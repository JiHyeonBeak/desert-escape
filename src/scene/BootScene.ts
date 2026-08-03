import Phaser from 'phaser';

// 게임 시작 시 가장 먼저 실행되는 씬. 에셋 로딩과 로딩 바 표시를 담당한다.
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;

    // 로딩 진행률을 보여줄 배경 박스와, 그 위를 채워나갈 진행 바.
    const progressBox = this.add.rectangle(width / 2, height / 2, 320, 24, 0x222222).setOrigin(0.5);
    const progressBar = this.add.rectangle(width / 2 - 156, height / 2, 4, 16, 0xffd166).setOrigin(0, 0.5);

    this.load.on('progress', (value: number) => {
      progressBar.width = 312 * value;
    });

    this.load.once('complete', () => {
      progressBox.destroy();
      progressBar.destroy();
    });

    // TODO: 실제 에셋 로드 (스프라이트, 타일맵, 오디오 등)
  }

  create(): void {
    this.scene.start('MenuScene');
  }
}
