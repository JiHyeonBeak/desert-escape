import Phaser from 'phaser';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly speed = 200;

  // Top-down games have no separate "look" input, so facing direction is
  // derived from the last non-zero movement direction (compass bearing:
  // 0 = North/up, clockwise). Consumed by the Compass system via each scene.
  private facingAngleDeg = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.cursors = scene.input.keyboard!.createCursorKeys();
  }

  update(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    if (this.cursors.left.isDown) body.setVelocityX(-this.speed);
    else if (this.cursors.right.isDown) body.setVelocityX(this.speed);

    if (this.cursors.up.isDown) body.setVelocityY(-this.speed);
    else if (this.cursors.down.isDown) body.setVelocityY(this.speed);

    if (body.velocity.x !== 0 || body.velocity.y !== 0) {
      this.facingAngleDeg = Player.velocityToBearing(body.velocity.x, body.velocity.y);
    }
  }

  getFacingAngleDeg(): number {
    return this.facingAngleDeg;
  }

  private static velocityToBearing(vx: number, vy: number): number {
    const angleRad = Math.atan2(vy, vx);
    const angleDeg = (angleRad * 180) / Math.PI;
    return ((angleDeg + 90) % 360 + 360) % 360;
  }
}
