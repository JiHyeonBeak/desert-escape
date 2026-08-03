import Phaser from 'phaser';

// 화면 하단에 잠깐 나타나는 알림 텍스트. UIEvent.ShowMessage 이벤트로 트리거된다.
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
    // 알파값 0으로 시작해서 완전히 투명한 상태(사실상 숨김)로 둔다.
    this.setAlpha(0);
    scene.add.existing(this);
  }

  show(message: string, duration = 2000): void {
    // 이전 메시지가 사라지기 전에 새 메시지가 오면, 이전 타이머를 취소하고 새로 예약한다.
    this.hideEvent?.remove();
    this.text.setText(message);
    this.setAlpha(1);
    this.hideEvent = this.scene.time.delayedCall(duration, () => this.setAlpha(0));
  }

  // 화면 리사이즈 시 위치를 다시 잡기 위한 메서드.
  reposition(x: number, y: number): void {
    this.setPosition(x, y);
  }
}
