import Phaser from 'phaser';

export class Rock extends Phaser.Physics.Arcade.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'rock');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setImmovable(true);
  }
}
