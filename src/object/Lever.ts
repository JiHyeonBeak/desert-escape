import Phaser from 'phaser';

// 클릭할 때마다 켜짐/꺼짐이 토글되는 레버. RuinsScene의 퍼즐 조각으로 쓰인다.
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
    // 씬이 이 이벤트를 구독해 퍼즐 진행 상태를 업데이트한다.
    this.emit('lever-toggle', this.engaged);
  }

  isEngaged(): boolean {
    return this.engaged;
  }
}
