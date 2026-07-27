import Phaser from 'phaser';
import { PauseMenuButton } from './PauseMenuButton';

export interface PauseMenuButtonDef {
  label: string;
  onActivate: () => void;
}

export interface PauseMenuUIConfig {
  x: number;
  y: number;
  buttons: PauseMenuButtonDef[];
}

const PANEL_WIDTH = 280;
const BUTTON_HEIGHT = 44;
const BUTTON_GAP = 12;
const TOP_PADDING = 70;
const BOTTOM_PADDING = 24;

export class PauseMenuUI extends Phaser.GameObjects.Container {
  private readonly panel: Phaser.GameObjects.Rectangle;
  private buttons: PauseMenuButton[] = [];
  private selectedIndex = 0;

  constructor(scene: Phaser.Scene, config: PauseMenuUIConfig) {
    super(scene, config.x, config.y);

    const buttonCount = config.buttons.length;
    const panelHeight =
      TOP_PADDING + buttonCount * BUTTON_HEIGHT + (buttonCount - 1) * BUTTON_GAP + BOTTOM_PADDING;

    this.panel = scene.add
      .rectangle(0, 0, PANEL_WIDTH, panelHeight, 0x0d0d0d, 0.95)
      .setStrokeStyle(2, 0xffd166)
      .setOrigin(0.5);
    this.add(this.panel);

    const title = scene.add
      .text(0, -panelHeight / 2 + 32, 'PAUSED', {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: '#ffd166',
      })
      .setOrigin(0.5);
    this.add(title);

    const firstButtonY = -panelHeight / 2 + TOP_PADDING + BUTTON_HEIGHT / 2;

    config.buttons.forEach((def, index) => {
      const button = new PauseMenuButton(scene, {
        x: 0,
        y: firstButtonY + index * (BUTTON_HEIGHT + BUTTON_GAP),
        width: PANEL_WIDTH - 40,
        height: BUTTON_HEIGHT,
        label: def.label,
        onActivate: def.onActivate,
        onHover: () => this.selectIndex(index),
      });
      this.add(button);
      this.buttons.push(button);
    });

    this.setScrollFactor(0);
    scene.add.existing(this);
    this.selectIndex(0);
  }

  selectIndex(index: number): void {
    if (index < 0 || index >= this.buttons.length) return;
    this.buttons[this.selectedIndex]?.setSelected(false);
    this.selectedIndex = index;
    this.buttons[this.selectedIndex].setSelected(true);
  }

  moveSelection(delta: number): void {
    const count = this.buttons.length;
    const next = (this.selectedIndex + delta + count) % count;
    this.selectIndex(next);
  }

  confirmSelection(): void {
    this.buttons[this.selectedIndex]?.activate();
  }
}
