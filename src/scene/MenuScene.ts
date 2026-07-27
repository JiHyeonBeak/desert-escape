import Phaser from 'phaser';
import { SaveManager } from '../system/SaveManager';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 3, 'Desert Escape', {
        fontSize: '48px',
        color: '#ffd166',
        fontFamily: 'Arial',
      })
      .setOrigin(0.5);

    const startButton = this.add
      .text(width / 2, height / 2, 'Start', {
        fontSize: '28px',
        color: '#ffffff',
        backgroundColor: '#8b5e3c',
        padding: { x: 24, y: 12 },
        fontFamily: 'Arial',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startButton.on('pointerdown', () => this.scene.start('DesertScene'));

    if (SaveManager.hasSave()) {
      const continueButton = this.add
        .text(width / 2, height / 2 + 64, 'Continue', {
          fontSize: '24px',
          color: '#ffffff',
          backgroundColor: '#4a4a4a',
          padding: { x: 24, y: 12 },
          fontFamily: 'Arial',
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      continueButton.on('pointerdown', () => {
        SaveManager.load();
        this.scene.start('DesertScene');
      });
    }
  }
}
