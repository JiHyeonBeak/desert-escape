import Phaser from 'phaser';

export const EventBus = new Phaser.Events.EventEmitter();

export enum UIEvent {
  StatsChanged = 'stats-changed',
  InventoryChanged = 'inventory-changed',
  ShowMessage = 'show-message',
}
