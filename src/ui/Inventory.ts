import Phaser from 'phaser';
import { InventoryManager } from '../system/InventoryManager';

export class Inventory extends Phaser.GameObjects.Container {
  private manager: InventoryManager;
  private slotTexts: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setScrollFactor(0);
    this.setDepth(950);
    this.setVisible(false);

    this.manager = InventoryManager.getInstance();

    const background = scene.add.rectangle(0, 0, 300, 200, 0x000000, 0.7).setOrigin(0);
    this.add(background);
  }

  toggle(): void {
    this.setVisible(!this.visible);
    if (this.visible) this.refresh();
  }

  refresh(): void {
    this.slotTexts.forEach((text) => text.destroy());
    this.slotTexts = [];

    this.manager.getItems().forEach((item, index) => {
      const text = this.scene.add.text(16, 16 + index * 24, `${item.name} x${item.quantity}`, {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial',
      });
      this.add(text);
      this.slotTexts.push(text);
    });
  }
}
