import Phaser from 'phaser';

export interface NotificationTextConfig {
  x: number;
  y: number;
  width?: number;
}

export class NotificationText extends Phaser.GameObjects.Container {
  private text: Phaser.GameObjects.Text;
  private hideEvent?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, config: NotificationTextConfig) {
    super(scene, config.x, config.y);
    const width = config.width ?? 360;

    const box = scene.add
      .rectangle(0, 0, width, 40, 0x000000, 0.7)
      .setStrokeStyle(1, 0xffd166, 0.6)
      .setOrigin(0.5);

    this.text = scene.add
      .text(0, 0, '', {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: width - 24 },
      })
      .setOrigin(0.5);

    this.add([box, this.text]);
    this.setScrollFactor(0);
    this.setDepth(950);
    this.setAlpha(0);
    scene.add.existing(this);
  }

  show(message: string, duration = 2000): void {
    this.hideEvent?.remove();
    this.text.setText(message);
    this.setAlpha(1);
    this.hideEvent = this.scene.time.delayedCall(duration, () => this.setAlpha(0));
  }

  reposition(x: number, y: number): void {
    this.setPosition(x, y);
  }
}
