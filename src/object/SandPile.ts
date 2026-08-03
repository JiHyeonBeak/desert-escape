import Phaser from 'phaser';

// 클릭하면 파헤쳐지며 사라지는 모래 더미. StormScene에서 숨겨진 통로를 여는 트리거.
export class SandPile extends Phaser.GameObjects.Sprite {
  private cleared = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'sand-pile');

    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.dig());
  }

  dig(): void {
    // 이미 파헤쳐졌다면 중복 실행하지 않는다.
    if (this.cleared) return;
    this.cleared = true;
    // 씬이 이 이벤트를 구독해 다음 씬으로 전환하는 등의 후속 처리를 한다.
    this.emit('sandpile-cleared', this);
    this.destroy();
  }

  isCleared(): boolean {
    return this.cleared;
  }
}
