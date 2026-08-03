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
 * 나침반에 표시될 관심 지점(오아시스, 퀘스트 목표, NPC, 웨이포인트, 보물 등)
 * 하나를 나타내는 순수 데이터 + 최소한의 setter. Phaser에 의존하지 않고
 * 렌더링도 하지 않는다 — 아이콘/색을 실제로 어떻게 그릴지는 CompassComponent가 결정한다.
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
