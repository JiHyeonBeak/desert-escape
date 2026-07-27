import Phaser from 'phaser';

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

  show(lines: string | string[]): void {
    this.queue = Array.isArray(lines) ? [...lines] : [lines];
    this.setVisible(true);
    this.advance();
  }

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
