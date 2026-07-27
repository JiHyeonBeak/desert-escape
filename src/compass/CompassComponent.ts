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
  angleDeg: number; // relative angle around the ring; 0 = dead ahead (top)
  priority: number;
}

const DEFAULT_RADIUS = 46;
const DEFAULT_VIEWING_ANGLE_DEG = 360;
const DEFAULT_ROTATION_SPEED_DEG_PER_SEC = 360;
const DEFAULT_MARKER_SPACING_DEG = 10;
const LABEL_RADIUS_OFFSET = 16;
const MARKER_RADIUS_INSET = 14;
const MARKER_ICON_SIZE = 6;

// Cardinals are projected through the same tape pipeline as world markers
// (fixed bearing instead of a computed one) so there is exactly one
// placement/spacing/clamping code path for the whole dial.
const CARDINAL_DIRECTIONS: ReadonlyArray<{ label: string; bearingDeg: number }> = [
  { label: 'N', bearingDeg: 0 },
  { label: 'E', bearingDeg: 90 },
  { label: 'S', bearingDeg: 180 },
  { label: 'W', bearingDeg: 270 },
];

/**
 * Fixed-to-screen circular compass dial. The ring itself never rotates —
 * cardinal letters and world markers move around its circumference as the
 * player turns, with 0° (dead ahead) always at the top. Anything outside
 * the configured viewing angle is culled before it would ever be placed,
 * so no mask is needed to keep content on the ring.
 */
export class CompassComponent extends Phaser.GameObjects.Container {
  private readonly manager: CompassManager;
  private readonly radius: number;
  private readonly viewingAngleDeg: number;
  private readonly rotationSpeed: number;
  private readonly markerSpacingDeg: number;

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

    // Fixed "you are facing this way" indicator — always at the top,
    // since the dial's own rotation is what the letters/markers convey.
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
    this.displayHeading = CompassComponent.approach(
      this.displayHeading,
      this.manager.getHeading(),
      this.rotationSpeed * (delta / 1000),
    );
    this.refresh();
  }

  private refresh(): void {
    const items: TapeItem[] = [];

    CARDINAL_DIRECTIONS.forEach(({ label, bearingDeg }) => {
      const relative = CompassComponent.relativeAngle(bearingDeg, this.displayHeading);
      if (Math.abs(relative) > this.viewingAngleDeg / 2) return;
      items.push({ key: `cardinal:${label}`, angleDeg: relative, priority: Number.POSITIVE_INFINITY });
    });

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

    const visibleIds = new Set(visibleMarkers.map((marker) => marker.id));
    this.markerShapes.forEach((shape, id) => {
      if (visibleIds.has(id)) return;
      shape.destroy();
      this.markerShapes.delete(id);
    });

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

  /** relativeAngleDeg=0 (dead ahead) maps to the top of the ring; positive is clockwise. */
  private toPosition(relativeAngleDeg: number, radius: number): { x: number; y: number } {
    const rad = Phaser.Math.DegToRad(relativeAngleDeg);
    return {
      x: radius * Math.sin(rad),
      y: -radius * Math.cos(rad),
    };
  }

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

  private static approach(current: number, target: number, maxDelta: number): number {
    const diff = ((target - current + 540) % 360) - 180;
    if (Math.abs(diff) <= maxDelta) return CompassComponent.normalize(current + diff);
    return CompassComponent.normalize(current + Math.sign(diff) * maxDelta);
  }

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
