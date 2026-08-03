import Phaser from 'phaser';

// 씬끼리 서로 직접 참조하지 않고도 상태 변화를 주고받기 위한 전역 이벤트 버스.
// (예: DesertScene의 플레이어 스탯 변화 → UIScene의 HP 바 갱신)
export const EventBus = new Phaser.Events.EventEmitter();

// UI 관련 이벤트 키 모음. 문자열을 여기저기 흩어 쓰지 않고 한곳에서 관리한다.
export enum UIEvent {
  StatsChanged = 'stats-changed',
  InventoryChanged = 'inventory-changed',
  ShowMessage = 'show-message',
}
