import { EventBus, UIEvent } from '../system/EventBus';

export type PlayerStatId = 'hp' | 'water' | 'stamina';

export interface PlayerStatBlock {
  hp: number;
  maxHp: number;
  water: number;
  maxWater: number;
  stamina: number;
  maxStamina: number;
}

export const DEFAULT_PLAYER_STATS: Readonly<PlayerStatBlock> = Object.freeze({
  hp: 100,
  maxHp: 100,
  water: 100,
  maxWater: 100,
  stamina: 100,
  maxStamina: 100,
});

const MAX_STAT_KEY: Record<PlayerStatId, keyof PlayerStatBlock> = {
  hp: 'maxHp',
  water: 'maxWater',
  stamina: 'maxStamina',
};

/**
 * Player 인스턴스 하나의 HP/물/스태미나를 소유한다. 싱글턴이 아니라 의도적으로
 * 인스턴스 스코프로 만들어서, 여러 Player 인스턴스(미래의 멀티플레이어)가
 * 하나의 전역 상태를 공유해 서로 값을 덮어쓰는 일이 없게 한다.
 *
 * setHp/setWater/setStamina 세 벌을 따로 노출하는 대신 PlayerStatId로
 * 제네릭하게 처리한다: 나중에 스탯을 하나 추가할 때 PlayerStatBlock과 이 맵만
 * 확장하면 되고, 메서드를 세 개씩 늘릴 필요가 없다.
 */
export class PlayerStatsController {
  private readonly stats: PlayerStatBlock;

  constructor(initial: PlayerStatBlock = { ...DEFAULT_PLAYER_STATS }) {
    this.stats = { ...initial };
  }

  get(id: PlayerStatId): number {
    return this.stats[id];
  }

  getMax(id: PlayerStatId): number {
    return this.stats[MAX_STAT_KEY[id]];
  }

  set(id: PlayerStatId, value: number): void {
    const max = this.getMax(id);
    this.stats[id] = Math.max(0, Math.min(max, value));
    this.emitChange();
  }

  modify(id: PlayerStatId, delta: number): void {
    this.set(id, this.stats[id] + delta);
  }

  getSnapshot(): Readonly<PlayerStatBlock> {
    return { ...this.stats };
  }

  // 값이 바뀔 때마다 UI에 알려 HUD 게이지가 즉시 갱신되게 한다.
  private emitChange(): void {
    EventBus.emit(UIEvent.StatsChanged, this.getSnapshot());
  }
}
