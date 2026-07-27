import Phaser from 'phaser';

export class Statue extends Phaser.GameObjects.Sprite {
  private activated = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'statue');

    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });
  }

  activate(): void {
    if (this.activated) return;
    this.activated = true;
    this.setTexture('statue-active');
  }

  isActivated(): boolean {
    return this.activated;
  }
}
