import Phaser from 'phaser';

export class Popup extends Phaser.GameObjects.Container {
  private box: Phaser.GameObjects.Rectangle;
  private text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, scene.scale.width / 2, scene.scale.height / 2);
    scene.add.existing(this);
    this.setScrollFactor(0);
    this.setVisible(false);
    this.setDepth(1000);

    this.box = scene.add
      .rectangle(0, 0, 360, 160, 0x1a1a1a, 0.95)
      .setStrokeStyle(2, 0xffd166)
      .setOrigin(0.5);
    this.text = scene.add
      .text(0, 0, '', {
        fontSize: '18px',
        color: '#ffffff',
        fontFamily: 'Arial',
        align: 'center',
        wordWrap: { width: 320 },
      })
      .setOrigin(0.5);

    this.add([this.box, this.text]);
  }

  show(message: string, duration = 2000): void {
    this.text.setText(message);
    this.setVisible(true);

    this.scene.time.delayedCall(duration, () => this.hide());
  }

  hide(): void {
    this.setVisible(false);
  }
}
