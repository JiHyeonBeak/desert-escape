import Phaser from 'phaser';
import { GameState } from '../system/GameState';
import { SaveManager } from '../system/SaveManager';

// 탈출 성공 엔딩 화면. 메뉴로 돌아가면 저장 데이터와 진행 상태를 모두 초기화한다.
export class EndingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EndingScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'EndingScene';

    const { width, height } = this.scale;

    this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0);
    this.add
      .text(width / 2, height / 2 - 40, '탈출 성공!', {
        fontSize: '40px',
        color: '#ffd166',
        fontFamily: 'Arial',
      })
      .setOrigin(0.5);

    const menuButton = this.add
      .text(width / 2, height / 2 + 40, 'Menu로', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#8b5e3c',
        padding: { x: 20, y: 10 },
        fontFamily: 'Arial',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    menuButton.on('pointerdown', () => {
      // 한 회차가 완전히 끝났으므로 다음 플레이를 위해 저장 데이터/진행 상태를 지운다.
      SaveManager.clear();
      GameState.getInstance().reset();
      this.scene.start('MenuScene');
    });
  }
}
