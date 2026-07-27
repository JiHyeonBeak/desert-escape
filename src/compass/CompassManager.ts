import { CompassMarker, CompassMarkerConfig } from './CompassMarker';

/**
 * Pure data + geometry layer: owns markers and the player's current
 * position/heading, and computes world bearings. No Phaser GameObjects, no
 * notion of strip width or field-of-view — those are presentation concerns
 * owned by CompassComponent. Keeping this class presentation-free means a
 * future minimap or radar could reuse it unchanged.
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

  /** World bearing (degrees, 0 = North, clockwise) from the player to a marker. */
  getBearingTo(marker: CompassMarker): number {
    return CompassManager.bearing(this.playerX, this.playerY, marker.x, marker.y);
  }

  private static bearing(fromX: number, fromY: number, toX: number, toY: number): number {
    const angleRad = Math.atan2(toY - fromY, toX - fromX);
    const angleDeg = (angleRad * 180) / Math.PI;
    return CompassManager.normalizeAngle(angleDeg + 90);
  }

  private static normalizeAngle(deg: number): number {
    return ((deg % 360) + 360) % 360;
  }
}
