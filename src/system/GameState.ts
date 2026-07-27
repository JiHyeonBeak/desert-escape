export interface GameFlags {
  [key: string]: boolean;
}

export class GameState {
  private static instance: GameState;

  currentSceneKey = 'BootScene';
  flags: GameFlags = {};

  private constructor() {}

  static getInstance(): GameState {
    if (!GameState.instance) {
      GameState.instance = new GameState();
    }
    return GameState.instance;
  }

  setFlag(key: string, value = true): void {
    this.flags[key] = value;
  }

  hasFlag(key: string): boolean {
    return !!this.flags[key];
  }

  reset(): void {
    this.currentSceneKey = 'BootScene';
    this.flags = {};
  }
}
