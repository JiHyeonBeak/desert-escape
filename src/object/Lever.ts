import Phaser from 'phaser';

export class Lever extends Phaser.GameObjects.Sprite {
  private engaged = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'lever-off');

    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.toggle());
  }

  toggle(): void {
    this.engaged = !this.engaged;
    this.setTexture(this.engaged ? 'lever-on' : 'lever-off');
    this.emit('lever-toggle', this.engaged);
  }

  isEngaged(): boolean {
    return this.engaged;
  }
}
