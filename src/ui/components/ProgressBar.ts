import Phaser from 'phaser';

export interface ProgressBarConfig {
  x: number;
  y: number;
  width: number;
  height?: number;
  fillColor: number;
  backgroundColor?: number;
  borderColor?: number;
  icon?: string;
}

export class ProgressBar extends Phaser.GameObjects.Container {
  private track: Phaser.GameObjects.Rectangle;
  private fill: Phaser.GameObjects.Rectangle;
  private barWidth: number;
  private percent = 1;

  constructor(scene: Phaser.Scene, config: ProgressBarConfig) {
    super(scene, config.x, config.y);

    this.barWidth = config.width;
    const barHeight = config.height ?? 14;

    this.track = scene.add
      .rectangle(0, 0, this.barWidth, barHeight, config.backgroundColor ?? 0x1a1a1a, 0.85)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, config.borderColor ?? 0x000000, 0.6);

    this.fill = scene.add
      .rectangle(2, 0, this.barWidth - 4, barHeight - 4, config.fillColor, 1)
      .setOrigin(0, 0.5);

    this.add([this.track, this.fill]);

    if (config.icon) {
      const label = scene.add
        .text(-8, 0, config.icon, {
          fontSize: '12px',
          fontFamily: 'Arial',
          color: '#ffffff',
        })
        .setOrigin(1, 0.5);
      this.add(label);
    }

    this.setScrollFactor(0);
    scene.add.existing(this);
  }

  setValue(current: number, max: number): void {
    this.percent = max > 0 ? Phaser.Math.Clamp(current / max, 0, 1) : 0;

    this.scene.tweens.add({
      targets: this.fill,
      width: Math.max(0, (this.barWidth - 4) * this.percent),
      duration: 150,
      ease: 'Sine.easeOut',
    });
  }

  setBarWidth(width: number): void {
    this.barWidth = width;
    this.track.width = width;
    this.fill.width = Math.max(0, (width - 4) * this.percent);
  }
}
