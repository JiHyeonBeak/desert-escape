import Phaser from 'phaser';
import { InventoryItem } from '../../system/InventoryManager';

export interface HotbarConfig {
  x: number;
  y: number;
  slotSize?: number;
  slotCount?: number;
}

const EMPTY_SLOT_COLOR = 0x1a1a1a;
const FILLED_SLOT_COLOR = 0x3a3a3a;
const SLOT_BORDER_COLOR = 0x555555;
const SELECTED_BORDER_COLOR = 0xffd166;

export class Hotbar extends Phaser.GameObjects.Container {
  private readonly slotCount: number;
  private slots: Phaser.GameObjects.Rectangle[] = [];
  private itemLabels: Phaser.GameObjects.Text[] = [];
  private selectedIndex = 0;

  constructor(scene: Phaser.Scene, config: HotbarConfig) {
    super(scene, config.x, config.y);

    const slotSize = config.slotSize ?? 48;
    this.slotCount = config.slotCount ?? 8;

    const gap = 6;
    const totalWidth = this.slotCount * slotSize + (this.slotCount - 1) * gap;
    const startX = -totalWidth / 2 + slotSize / 2;

    for (let i = 0; i < this.slotCount; i++) {
      const slotX = startX + i * (slotSize + gap);

      const slot = scene.add
        .rectangle(slotX, 0, slotSize, slotSize, EMPTY_SLOT_COLOR, 0.75)
        .setStrokeStyle(2, SLOT_BORDER_COLOR);
      this.add(slot);
      this.slots.push(slot);

      const itemLabel = scene.add
        .text(slotX, 4, '', {
          fontSize: '11px',
          fontFamily: 'Arial',
          color: '#ffffff',
          align: 'center',
        })
        .setOrigin(0.5);
      this.add(itemLabel);
      this.itemLabels.push(itemLabel);

      const indexTag = scene.add
        .text(slotX - slotSize / 2 + 4, -slotSize / 2 + 2, `${i + 1}`, {
          fontSize: '10px',
          fontFamily: 'Arial',
          color: '#999999',
        })
        .setOrigin(0, 0);
      this.add(indexTag);
    }

    this.setScrollFactor(0);
    scene.add.existing(this);
    this.highlightSlot(0);
  }

  setItems(items: InventoryItem[]): void {
    for (let i = 0; i < this.slotCount; i++) {
      const item = items[i];
      this.itemLabels[i].setText(item ? `${item.name}\nx${item.quantity}` : '');
      this.slots[i].setFillStyle(item ? FILLED_SLOT_COLOR : EMPTY_SLOT_COLOR, 0.75);
    }
  }

  highlightSlot(index: number): void {
    if (index < 0 || index >= this.slotCount) return;
    this.slots[this.selectedIndex]?.setStrokeStyle(2, SLOT_BORDER_COLOR);
    this.selectedIndex = index;
    this.slots[index].setStrokeStyle(3, SELECTED_BORDER_COLOR);
  }

  getSelectedIndex(): number {
    return this.selectedIndex;
  }
}
