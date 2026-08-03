import Phaser from 'phaser';

// 클릭하면 한 번만 활성화되는 조각상. PyramidScene의 퍼즐 조각으로 쓰인다.
export class Statue extends Phaser.GameObjects.Sprite {
  private activated = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'statue');

    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });
  }

  activate(): void {
    // 이미 활성화됐다면 다시 실행하지 않는다(1회성).
    if (this.activated) return;
    this.activated = true;
    this.setTexture('statue-active');
  }

  isActivated(): boolean {
    return this.activated;
  }
}
