// PauseMenuScene ↔ 다른 씬/시스템이 EventBus로 주고받는 이벤트 키 모음.
export enum PauseMenuEvent {
  Opened = 'pause-menu-opened',
  Closed = 'pause-menu-closed',
  SaveGame = 'save-game',
  LoadGame = 'load-game',
}
