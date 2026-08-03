import Phaser from 'phaser';

// 화면 중앙에 잠깐 떴다가 자동으로 사라지는 알림 박스 ("숨겨진 통로를 발견했다!" 등).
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
        fontFamily: 'Arial',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 320 },
      })
      .setOrigin(0.5);

    this.add([this.box, this.text]);
  }

  show(message: string, duration = 2000): void {
    this.text.setText(message);
    this.setVisible(true);

    // duration이 지나면 자동으로 숨긴다. 별도의 닫기 버튼이 없는 알림용 UI.
    this.scene.time.delayedCall(duration, () => this.hide());
  }

  hide(): void {
    this.setVisible(false);
  }
}
