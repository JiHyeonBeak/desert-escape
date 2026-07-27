import { EventBus, UIEvent } from './EventBus';

export interface StatSnapshot {
  hp: number;
  maxHp: number;
  water: number;
  maxWater: number;
  stamina: number;
  maxStamina: number;
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, value));
}

export class PlayerStats {
  private static instance: PlayerStats;

  readonly maxHp = 100;
  readonly maxWater = 100;
  readonly maxStamina = 100;

  private hp = this.maxHp;
  private water = this.maxWater;
  private stamina = this.maxStamina;

  private constructor() {}

  static getInstance(): PlayerStats {
    if (!PlayerStats.instance) {
      PlayerStats.instance = new PlayerStats();
    }
    return PlayerStats.instance;
  }

  setHp(value: number): void {
    this.hp = clamp(value, this.maxHp);
    this.emit();
  }

  damage(amount: number): void {
    this.setHp(this.hp - amount);
  }

  heal(amount: number): void {
    this.setHp(this.hp + amount);
  }

  setWater(value: number): void {
    this.water = clamp(value, this.maxWater);
    this.emit();
  }

  drainWater(amount: number): void {
    this.setWater(this.water - amount);
  }

  setStamina(value: number): void {
    this.stamina = clamp(value, this.maxStamina);
    this.emit();
  }

  drainStamina(amount: number): void {
    this.setStamina(this.stamina - amount);
  }

  restoreStamina(amount: number): void {
    this.setStamina(this.stamina + amount);
  }

  getSnapshot(): StatSnapshot {
    return {
      hp: this.hp,
      maxHp: this.maxHp,
      water: this.water,
      maxWater: this.maxWater,
      stamina: this.stamina,
      maxStamina: this.maxStamina,
    };
  }

  reset(): void {
    this.hp = this.maxHp;
    this.water = this.maxWater;
    this.stamina = this.maxStamina;
    this.emit();
  }

  private emit(): void {
    EventBus.emit(UIEvent.StatsChanged, this.getSnapshot());
  }
}
