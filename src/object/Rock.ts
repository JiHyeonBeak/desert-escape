import Phaser from 'phaser';

// 밀리지 않는 정적 장애물. 플레이어와 collider로 연결해 통과를 막는 용도.
export class Rock extends Phaser.Physics.Arcade.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'rock');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 충돌해도 밀려나지 않도록 고정.
    this.setImmovable(true);
  }
}
