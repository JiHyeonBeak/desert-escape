import Phaser from 'phaser';
import { GameState } from '../system/GameState';
import { EventBus } from '../system/EventBus';
import { PauseMenuEvent } from '../system/PauseMenuEvents';
import { PauseMenuUI } from '../ui/components/PauseMenuUI';

// The gameplay ("GameScene") keys this menu is allowed to pause/resume.
// BootScene/MenuScene/EndingScene never launch this scene, so ESC is a no-op there.
const PAUSABLE_SCENE_KEYS = ['DesertScene', 'RuinsScene', 'StormScene', 'PyramidScene', 'GameScene'];

export class PauseMenuScene extends Phaser.Scene {
  private overlay!: Phaser.GameObjects.Rectangle;
  private ui!: PauseMenuUI;
  private isOpen = false;
  private pausedSceneKey: string | null = null;

  constructor() {
    super({ key: 'PauseMenuScene', active: false });
  }

  create(): void {
    const { width, height } = this.scale;

    this.overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.6).setOrigin(0);
    this.overlay.setScrollFactor(0);
    this.overlay.setVisible(false);

    this.ui = new PauseMenuUI(this, {
      x: width / 2,
      y: height / 2,
      buttons: [
        { label: 'Save Game', onActivate: () => this.handleSave() },
        { label: 'Load Game', onActivate: () => this.handleLoad() },
        { label: 'Return to Title', onActivate: () => this.handleReturnToTitle() },
      ],
    });
    this.ui.setVisible(false);

    const keyboard = this.input.keyboard!;
    keyboard.on('keydown-ESC', () => this.toggle());
    keyboard.on('keydown-UP', () => {
      if (this.isOpen) this.ui.moveSelection(-1);
    });
    keyboard.on('keydown-DOWN', () => {
      if (this.isOpen) this.ui.moveSelection(1);
    });
    keyboard.on('keydown-ENTER', () => {
      if (this.isOpen) this.ui.confirmSelection();
    });

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.overlay.setSize(width, height);
    this.ui.setPosition(width / 2, height / 2);
  }

  private toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private open(): void {
    const activeKey = GameState.getInstance().currentSceneKey;
    if (!PAUSABLE_SCENE_KEYS.includes(activeKey)) return;

    this.pausedSceneKey = activeKey;
    this.scene.pause(activeKey);

    this.isOpen = true;
    this.overlay.setVisible(true);
    this.ui.setVisible(true);
    this.scene.bringToTop();

    EventBus.emit(PauseMenuEvent.Opened);
  }

  private close(): void {
    if (this.pausedSceneKey) {
      this.scene.resume(this.pausedSceneKey);
    }
    this.pausedSceneKey = null;

    this.isOpen = false;
    this.overlay.setVisible(false);
    this.ui.setVisible(false);

    EventBus.emit(PauseMenuEvent.Closed);
  }

  private handleSave(): void {
    EventBus.emit(PauseMenuEvent.SaveGame);
  }

  private handleLoad(): void {
    EventBus.emit(PauseMenuEvent.LoadGame);
  }

  private handleReturnToTitle(): void {
    const pausedKey = this.pausedSceneKey;

    this.isOpen = false;
    this.pausedSceneKey = null;
    this.overlay.setVisible(false);
    this.ui.setVisible(false);

    if (pausedKey) this.scene.stop(pausedKey);
    this.scene.stop('UIScene');
    this.scene.start('MenuScene');
    this.scene.stop();
  }
}
