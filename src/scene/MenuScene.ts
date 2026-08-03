import Phaser from 'phaser';
import { SaveManager } from '../system/SaveManager';

// 타이틀 화면. 새 게임 시작 또는 저장된 게임 이어하기를 선택한다.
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

    // 저장된 데이터가 있을 때만 이어하기 버튼을 보여준다.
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
