// 세이브/로드, 씬 전환과 무관하게 게임 전체에서 하나만 존재해야 하는 진행 상태.
export interface GameFlags {
  [key: string]: boolean;
}

export class GameState {
  private static instance: GameState;

  // 현재 활성화된 게임플레이 씬의 키. PauseMenuScene이 "지금 어떤 씬을 멈춰야 하는지"
  // 판단하거나, EndingScene 등에서 초기화 여부를 확인할 때 쓰인다.
  currentSceneKey = 'BootScene';
  // 퀘스트 진행, 문 해제 여부 등 온/오프 형태의 진행 플래그.
  flags: GameFlags = {};

  // 싱글턴이므로 외부에서 직접 생성하지 못하도록 생성자를 비공개로 막는다.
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

  // 타이틀로 돌아갈 때(엔딩 이후 재시작 등) 진행 상태를 초기 상태로 되돌린다.
  reset(): void {
    this.currentSceneKey = 'BootScene';
    this.flags = {};
  }
}
