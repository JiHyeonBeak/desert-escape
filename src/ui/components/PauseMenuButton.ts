import Phaser from 'phaser';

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

    this.background.on('pointerover', () => config.onHover?.());
    this.background.on('pointerdown', () => this.onActivate());

    scene.add.existing(this);
  }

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
