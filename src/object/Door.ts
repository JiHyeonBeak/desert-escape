import Phaser from 'phaser';

export class Door extends Phaser.Physics.Arcade.Sprite {
  private locked: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, locked = true) {
    super(scene, x, y, 'door');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.locked = locked;
    (this.body as Phaser.Physics.Arcade.Body).setImmovable(true);
    this.setInteractive();
  }

  unlock(): void {
    this.locked = false;
    this.setTexture('door-open');
  }

  isLocked(): boolean {
    return this.locked;
  }

  open(): void {
    if (this.locked) return;
    this.setTexture('door-open');
  }
}
