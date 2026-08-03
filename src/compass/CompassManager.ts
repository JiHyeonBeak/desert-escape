import { CompassMarker, CompassMarkerConfig } from './CompassMarker';

/**
 * 순수 데이터 + 기하 계산 레이어: 마커들과 플레이어의 현재 위치/방향을 갖고
 * 있으면서 월드 방위각(bearing)을 계산한다. Phaser GameObject도 없고,
 * 다이얼의 폭이나 시야각 같은 개념도 없다 — 그런 표현 관련 관심사는
 * CompassComponent가 담당한다. 이렇게 표현 로직을 분리해 두면 나중에
 * 미니맵이나 레이더를 추가할 때도 이 클래스를 그대로 재사용할 수 있다.
 */
export class CompassManager {
  private readonly markers = new Map<string, CompassMarker>();
  private heading = 0;
  private playerX = 0;
  private playerY = 0;

  setHeading(degrees: number): void {
    this.heading = CompassManager.normalizeAngle(degrees);
  }

  getHeading(): number {
    return this.heading;
  }

  setPlayerPosition(x: number, y: number): void {
    this.playerX = x;
    this.playerY = y;
  }

  // id가 이미 있으면 값만 갱신(upsert), 없으면 새로 만들어 등록한다.
  upsertMarker(config: CompassMarkerConfig): CompassMarker {
    const existing = this.markers.get(config.id);
    if (existing) {
      existing.setPosition(config.x, config.y);
      existing.icon = config.icon;
      existing.color = config.color;
      existing.priority = config.priority ?? existing.priority;
      existing.visible = config.visible ?? existing.visible;
      return existing;
    }

    const marker = new CompassMarker(config);
    this.markers.set(marker.id, marker);
    return marker;
  }

  removeMarker(id: string): void {
    this.markers.delete(id);
  }

  getMarker(id: string): CompassMarker | undefined {
    return this.markers.get(id);
  }

  getMarkers(): CompassMarker[] {
    return Array.from(this.markers.values());
  }

  /** 플레이어 위치 기준으로 특정 마커를 향한 월드 방위각(도, 0=북쪽, 시계방향). */
  getBearingTo(marker: CompassMarker): number {
    return CompassManager.bearing(this.playerX, this.playerY, marker.x, marker.y);
  }

  private static bearing(fromX: number, fromY: number, toX: number, toY: number): number {
    const angleRad = Math.atan2(toY - fromY, toX - fromX);
    const angleDeg = (angleRad * 180) / Math.PI;
    // 수학 좌표계(동쪽=0, 반시계) → 나침반 좌표계(북쪽=0, 시계방향)로 90도 회전.
    return CompassManager.normalizeAngle(angleDeg + 90);
  }

  private static normalizeAngle(deg: number): number {
    return ((deg % 360) + 360) % 360;
  }
}
