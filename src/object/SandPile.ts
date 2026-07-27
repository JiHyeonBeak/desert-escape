import Phaser from 'phaser';

export class SandPile extends Phaser.GameObjects.Sprite {
  private cleared = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'sand-pile');

    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.dig());
  }

  dig(): void {
    if (this.cleared) return;
    this.cleared = true;
    this.emit('sandpile-cleared', this);
    this.destroy();
  }

  isCleared(): boolean {
    return this.cleared;
  }
}
