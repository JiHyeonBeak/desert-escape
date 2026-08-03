import Phaser from 'phaser';

// 잠금/해제 상태를 갖는 문. 퍼즐이 완료되면 unlock()이 호출되어 통과 가능해진다.
export class Door extends Phaser.Physics.Arcade.Sprite {
  private locked: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, locked = true) {
    super(scene, x, y, 'door');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.locked = locked;
    // 플레이어가 부딪혀도 밀려나지 않도록 고정된 물리 바디로 설정.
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
    // 잠긴 상태에서는 열리지 않는다.
    if (this.locked) return;
    this.setTexture('door-open');
  }
}
