export type CompassMarkerIcon = 'circle' | 'square' | 'triangle' | 'diamond' | 'star';

export interface CompassMarkerConfig {
  id: string;
  x: number;
  y: number;
  icon: CompassMarkerIcon;
  color: number;
  priority?: number;
  visible?: boolean;
}

/**
 * A single navigable point of interest (oasis, quest objective, NPC,
 * waypoint, treasure, ...). Plain data + minimal mutators — no Phaser
 * dependency, no rendering. CompassComponent decides how an icon/color
 * actually gets drawn.
 */
export class CompassMarker {
  readonly id: string;
  x: number;
  y: number;
  icon: CompassMarkerIcon;
  color: number;
  priority: number;
  visible: boolean;

  constructor(config: CompassMarkerConfig) {
    this.id = config.id;
    this.x = config.x;
    this.y = config.y;
    this.icon = config.icon;
    this.color = config.color;
    this.priority = config.priority ?? 0;
    this.visible = config.visible ?? true;
  }

  setPosition(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
  }
}
