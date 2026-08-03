import Phaser from 'phaser';

// PauseMenuUI를 구성하는 개별 버튼. 마우스 클릭과 키보드(방향키+Enter) 선택을 모두 지원한다.
export interface PauseMenuButtonConfig {
  x: number;
  y: number;
  width: number;
  height?: number;
  label: string;
  onActivate: () => void;
  onHover?: () => void;
}

const IDLE_STROKE_COLOR = 0x555555;
const SELECTED_STROKE_COLOR = 0xffd166;

export class PauseMenuButton extends Phaser.GameObjects.Container {
  private readonly background: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;
  private readonly onActivate: () => void;
  private selected = false;

  constructor(scene: Phaser.Scene, config: PauseMenuButtonConfig) {
    super(scene, config.x, config.y);

    const width = config.width;
    const height = config.height ?? 44;
    this.onActivate = config.onActivate;

    this.background = scene.add
      .rectangle(0, 0, width, height, 0x1a1a1a, 0.9)
      .setStrokeStyle(2, IDLE_STROKE_COLOR)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.label = scene.add
      .text(0, 0, config.label, {
        fontSize: '20px',
        fontFamily: 'Arial',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add([this.background, this.label]);
    this.setSize(width, height);

    // 마우스 오버 시 키보드 탐색 인덱스도 함께 옮겨주기 위해 onHover 콜백을 연결한다.
    this.background.on('pointerover', () => config.onHover?.());
    this.background.on('pointerdown', () => this.onActivate());

    scene.add.existing(this);
  }

  // 현재 키보드로 선택된 버튼인지 여부에 따라 테두리/글자색을 강조한다.
  setSelected(selected: boolean): void {
    this.selected = selected;
    this.background.setStrokeStyle(selected ? 3 : 2, selected ? SELECTED_STROKE_COLOR : IDLE_STROKE_COLOR);
    this.label.setColor(selected ? '#ffd166' : '#ffffff');
  }

  isSelected(): boolean {
    return this.selected;
  }

  activate(): void {
    this.onActivate();
  }

  setButtonWidth(width: number): void {
    this.background.width = width;
    this.setSize(width, this.background.height);
  }
}
