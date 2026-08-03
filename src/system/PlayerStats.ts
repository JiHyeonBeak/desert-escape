import { EventBus, UIEvent } from './EventBus';

// UIScene의 HP/물/스태미나 바가 구독하는 상태 스냅샷.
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

// 전역 싱글턴으로 관리하는 플레이어 스탯. UIScene이 시작할 때 초기값을
// 읽어가는 용도로 쓰이며, entities/Player.ts의 인스턴스 스코프 스탯
// (PlayerStatsController)와는 별개의 소스라는 점에 주의.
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

  // 값이 바뀔 때마다 UI에 알려서 게이지 바가 즉시 갱신되게 한다.
  private emit(): void {
    EventBus.emit(UIEvent.StatsChanged, this.getSnapshot());
  }
}
