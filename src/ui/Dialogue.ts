import Phaser from 'phaser';

// 화면 하단에 표시되는 대사창. 여러 줄을 큐에 넣고 advance()로 한 줄씩 진행한다.
export class Dialogue extends Phaser.GameObjects.Container {
  private box: Phaser.GameObjects.Rectangle;
  private text: Phaser.GameObjects.Text;
  private queue: string[] = [];

  constructor(scene: Phaser.Scene) {
    super(scene, 0, scene.scale.height - 120);
    scene.add.existing(this);
    this.setScrollFactor(0);
    this.setDepth(950);
    this.setVisible(false);

    this.box = scene.add.rectangle(0, 0, scene.scale.width, 120, 0x000000, 0.8).setOrigin(0);
    this.text = scene.add.text(16, 16, '', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      wordWrap: { width: scene.scale.width - 32 },
    });

    this.add([this.box, this.text]);
  }

  // 문자열 하나 또는 여러 줄 배열을 받아 큐에 넣고 첫 줄을 바로 보여준다.
  show(lines: string | string[]): void {
    this.queue = Array.isArray(lines) ? [...lines] : [lines];
    this.setVisible(true);
    this.advance();
  }

  // 큐에서 다음 줄을 꺼내 표시하고, 더 이상 남은 줄이 없으면 대사창을 숨긴다.
  advance(): void {
    const line = this.queue.shift();
    if (line === undefined) {
      this.setVisible(false);
      return;
    }
    this.text.setText(line);
  }

  isActive(): boolean {
    return this.visible;
  }
}
