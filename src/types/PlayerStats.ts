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
 * Owns a single Player instance's HP/Water/Stamina. Deliberately
 * instance-scoped rather than a singleton, so multiple Player instances
 * (future multiplayer) never share state through a shared global.
 *
 * Generic over PlayerStatId instead of exposing setHp/setWater/setStamina
 * trios: adding a new stat later only extends PlayerStatBlock + this map,
 * not three new methods.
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

  private emitChange(): void {
    EventBus.emit(UIEvent.StatsChanged, this.getSnapshot());
  }
}
