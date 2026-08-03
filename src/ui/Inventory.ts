import Phaser from 'phaser';
import { InventoryManager } from '../system/InventoryManager';

// 인벤토리 아이템 전체 목록을 보여주는 토글형 팝업 창.
export class Inventory extends Phaser.GameObjects.Container {
  private manager: InventoryManager;
  private slotTexts: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setScrollFactor(0);
    this.setDepth(950);
    // 기본은 숨김 상태. toggle()로 열고 닫는다.
    this.setVisible(false);

    this.manager = InventoryManager.getInstance();

    const background = scene.add.rectangle(0, 0, 300, 200, 0x000000, 0.7).setOrigin(0);
    this.add(background);
  }

  toggle(): void {
    this.setVisible(!this.visible);
    // 열릴 때마다 최신 인벤토리 상태로 다시 그린다.
    if (this.visible) this.refresh();
  }

  refresh(): void {
    // 이전에 그렸던 텍스트를 모두 지우고 현재 아이템 목록으로 다시 생성한다.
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
