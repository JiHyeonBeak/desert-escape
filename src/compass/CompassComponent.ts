import Phaser from 'phaser';
import { CompassManager } from './CompassManager';
import { CompassMarker } from './CompassMarker';

export interface CompassComponentConfig {
  x: number;
  y: number;
  radius?: number;
  viewingAngleDeg?: number;
  rotationSpeedDegPerSec?: number;
  markerSpacingDeg?: number;
}

interface TapeItem {
  key: string;
  angleDeg: number; // 다이얼을 둘러싼 상대 각도; 0 = 정면(다이얼 맨 위)
  priority: number;
}

const DEFAULT_RADIUS = 46;
const DEFAULT_VIEWING_ANGLE_DEG = 360;
const DEFAULT_ROTATION_SPEED_DEG_PER_SEC = 360;
const DEFAULT_MARKER_SPACING_DEG = 10;
const LABEL_RADIUS_OFFSET = 16;
const MARKER_RADIUS_INSET = 14;
const MARKER_ICON_SIZE = 6;

// 동서남북 방위도 월드 마커와 동일한 "테이프" 파이프라인(계산된 방위각이 아니라
// 고정된 방위각)으로 처리한다. 그래야 다이얼 전체에 배치/간격조정/클램핑 로직이
// 단 하나만 존재하게 된다.
const CARDINAL_DIRECTIONS: ReadonlyArray<{ label: string; bearingDeg: number }> = [
  { label: 'N', bearingDeg: 0 },
  { label: 'E', bearingDeg: 90 },
  { label: 'S', bearingDeg: 180 },
  { label: 'W', bearingDeg: 270 },
];

/**
 * 화면에 고정된 원형 나침반 다이얼. 다이얼 링 자체는 회전하지 않고,
 * 플레이어가 방향을 바꾸면 방위 글자와 월드 마커들이 그 둘레를 따라 움직인다.
 * 0°(정면)는 항상 다이얼 맨 위를 가리킨다. 설정된 시야각을 벗어난 항목은
 * 애초에 배치 계산에서 걸러지므로, 링 안에 내용을 가두기 위한 마스크가 필요 없다.
 */
export class CompassComponent extends Phaser.GameObjects.Container {
  private readonly manager: CompassManager;
  private readonly radius: number;
  private readonly viewingAngleDeg: number;
  private readonly rotationSpeed: number;
  private readonly markerSpacingDeg: number;

  // 실제 heading(즉시값)이 아니라 화면에 보여줄 값. approach()로 서서히 따라가게 해
  // 방향이 갑자기 바뀌어도 다이얼이 부드럽게 회전하는 것처럼 보이게 한다.
  private displayHeading = 0;

  private readonly cardinalTexts = new Map<string, Phaser.GameObjects.Text>();
  private readonly markerShapes = new Map<string, Phaser.GameObjects.Shape>();

  constructor(scene: Phaser.Scene, config: CompassComponentConfig, manager: CompassManager) {
    super(scene, config.x, config.y);
    this.manager = manager;

    this.radius = config.radius ?? DEFAULT_RADIUS;
    this.viewingAngleDeg = Phaser.Math.Clamp(config.viewingAngleDeg ?? DEFAULT_VIEWING_ANGLE_DEG, 1, 360);
    this.rotationSpeed = config.rotationSpeedDegPerSec ?? DEFAULT_ROTATION_SPEED_DEG_PER_SEC;
    this.markerSpacingDeg = config.markerSpacingDeg ?? DEFAULT_MARKER_SPACING_DEG;

    const dial = scene.add.circle(0, 0, this.radius, 0x1a1a1a, 0.7).setStrokeStyle(2, 0xffd166, 0.8);
    this.add(dial);

    // "지금 이 방향을 보고 있다"를 나타내는 고정 표식 — 항상 맨 위에 있다.
    // 방향 변화는 다이얼 자체가 아니라 글자/마커의 움직임으로 표현되기 때문.
    const facingPointer = scene.add
      .triangle(0, -this.radius - 6, -5, 8, 5, 8, 0, 0, 0xffd166)
      .setOrigin(0.5, 0.5);
    this.add(facingPointer);

    CARDINAL_DIRECTIONS.forEach(({ label }) => {
      const text = scene.add
        .text(0, 0, label, {
          fontSize: '14px',
          fontFamily: 'Arial',
          color: '#ffd166',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setVisible(false);
      this.add(text);
      this.cardinalTexts.set(label, text);
    });

    this.setScrollFactor(0);
    scene.add.existing(this);
  }

  update(delta: number): void {
    // 목표 heading(manager가 갖고 있는 실제값)을 향해 이번 프레임에 회전할 수 있는
    // 최대 각도만큼만 displayHeading을 이동시킨다.
    this.displayHeading = CompassComponent.approach(
      this.displayHeading,
      this.manager.getHeading(),
      this.rotationSpeed * (delta / 1000),
    );
    this.refresh();
  }

  private refresh(): void {
    const items: TapeItem[] = [];

    // 시야각 안에 들어오는 방위(N/E/S/W)만 표시 대상에 포함시킨다.
    CARDINAL_DIRECTIONS.forEach(({ label, bearingDeg }) => {
      const relative = CompassComponent.relativeAngle(bearingDeg, this.displayHeading);
      if (Math.abs(relative) > this.viewingAngleDeg / 2) return;
      items.push({ key: `cardinal:${label}`, angleDeg: relative, priority: Number.POSITIVE_INFINITY });
    });

    // 보이는 마커 중 시야각 안에 들어오는 것만 골라낸다.
    const visibleMarkers = this.manager
      .getMarkers()
      .filter((marker) => marker.visible)
      .map((marker) => ({ marker, bearingDeg: this.manager.getBearingTo(marker) }))
      .filter(({ bearingDeg }) => {
        const relative = CompassComponent.relativeAngle(bearingDeg, this.displayHeading);
        return Math.abs(relative) <= this.viewingAngleDeg / 2;
      });

    visibleMarkers.forEach(({ marker, bearingDeg }) => {
      const relative = CompassComponent.relativeAngle(bearingDeg, this.displayHeading);
      items.push({ key: `marker:${marker.id}`, angleDeg: relative, priority: marker.priority });
    });

    this.applySpacing(items);
    this.applyPositions(
      items,
      visibleMarkers.map(({ marker }) => marker),
    );
  }

  // 각도순으로 정렬한 뒤, 인접 항목끼리 너무 가까우면 최소 간격만큼 밀어내
  // 다이얼 위에서 글자/마커가 겹쳐 보이지 않게 한다.
  private applySpacing(items: TapeItem[]): void {
    items.sort((a, b) => a.angleDeg - b.angleDeg);
    for (let i = 1; i < items.length; i++) {
      const previous = items[i - 1];
      const current = items[i];
      if (current.angleDeg - previous.angleDeg < this.markerSpacingDeg) {
        current.angleDeg = previous.angleDeg + this.markerSpacingDeg;
      }
    }
  }

  private applyPositions(items: TapeItem[], visibleMarkers: CompassMarker[]): void {
    const angleByKey = new Map(items.map((item) => [item.key, item.angleDeg]));

    // 방위 글자: 시야각 밖으로 나가면 숨기고, 안에 있으면 계산된 위치로 이동.
    CARDINAL_DIRECTIONS.forEach(({ label }) => {
      const text = this.cardinalTexts.get(label)!;
      const angleDeg = angleByKey.get(`cardinal:${label}`);
      if (angleDeg === undefined) {
        text.setVisible(false);
        return;
      }
      text.setVisible(true);
      const { x, y } = this.toPosition(angleDeg, this.radius + LABEL_RADIUS_OFFSET);
      text.setPosition(x, y);
    });

    // 더 이상 보이지 않게 된 마커의 도형은 제거해 메모리와 화면에 남지 않게 한다.
    const visibleIds = new Set(visibleMarkers.map((marker) => marker.id));
    this.markerShapes.forEach((shape, id) => {
      if (visibleIds.has(id)) return;
      shape.destroy();
      this.markerShapes.delete(id);
    });

    // 보이는 마커: 도형이 없으면 새로 만들고, 있으면 재사용하며 위치만 갱신.
    visibleMarkers.forEach((marker) => {
      const angleDeg = angleByKey.get(`marker:${marker.id}`);
      if (angleDeg === undefined) return;

      let shape = this.markerShapes.get(marker.id);
      if (!shape) {
        shape = this.createMarkerShape(marker);
        this.markerShapes.set(marker.id, shape);
        this.add(shape);
      }
      const { x, y } = this.toPosition(angleDeg, this.radius - MARKER_RADIUS_INSET);
      shape.setPosition(x, y);
    });
  }

  /** relativeAngleDeg=0(정면)은 다이얼 맨 위에 대응하고, 양수는 시계 방향이다. */
  private toPosition(relativeAngleDeg: number, radius: number): { x: number; y: number } {
    const rad = Phaser.Math.DegToRad(relativeAngleDeg);
    return {
      x: radius * Math.sin(rad),
      y: -radius * Math.cos(rad),
    };
  }

  // 마커의 아이콘 종류에 따라 실제로 그릴 Phaser 도형을 생성한다.
  private createMarkerShape(marker: CompassMarker): Phaser.GameObjects.Shape {
    switch (marker.icon) {
      case 'triangle':
        return this.scene.add.triangle(
          0,
          0,
          0,
          -MARKER_ICON_SIZE,
          -MARKER_ICON_SIZE,
          MARKER_ICON_SIZE,
          MARKER_ICON_SIZE,
          MARKER_ICON_SIZE,
          marker.color,
        );
      case 'diamond':
        return this.scene.add
          .rectangle(0, 0, MARKER_ICON_SIZE * 1.4, MARKER_ICON_SIZE * 1.4, marker.color)
          .setRotation(Math.PI / 4);
      case 'square':
        return this.scene.add.rectangle(0, 0, MARKER_ICON_SIZE * 1.6, MARKER_ICON_SIZE * 1.6, marker.color);
      case 'star':
        return this.scene.add.star(0, 0, 5, MARKER_ICON_SIZE * 0.5, MARKER_ICON_SIZE, marker.color);
      case 'circle':
      default:
        return this.scene.add.circle(0, 0, MARKER_ICON_SIZE * 0.8, marker.color);
    }
  }

  // current를 target 쪽으로 최대 maxDelta만큼만 이동시킨다 (부드러운 회전 애니메이션).
  // 540을 더한 뒤 360으로 나머지 연산하는 것은 -180~180 범위의 최단 회전 방향을 구하기 위함.
  private static approach(current: number, target: number, maxDelta: number): number {
    const diff = ((target - current + 540) % 360) - 180;
    if (Math.abs(diff) <= maxDelta) return CompassComponent.normalize(current + diff);
    return CompassComponent.normalize(current + Math.sign(diff) * maxDelta);
  }

  // 절대 방위각과 현재 heading의 차이를 -180~180 범위의 상대 각도로 변환한다.
  private static relativeAngle(bearingDeg: number, headingDeg: number): number {
    let diff = (bearingDeg - headingDeg) % 360;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return diff;
  }

  private static normalize(deg: number): number {
    return ((deg % 360) + 360) % 360;
  }
}
