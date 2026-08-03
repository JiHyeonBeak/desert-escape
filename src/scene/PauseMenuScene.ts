import Phaser from 'phaser';
import { GameState } from '../system/GameState';
import { EventBus } from '../system/EventBus';
import { PauseMenuEvent } from '../system/PauseMenuEvents';
import { PauseMenuUI } from '../ui/components/PauseMenuUI';

// 게임플레이("GameScene") 씬만 일시정지/재개 대상이 된다.
// BootScene/MenuScene/EndingScene에서는 이 씬을 launch하지 않으므로 ESC를 눌러도 아무 일도 없다.
const PAUSABLE_SCENE_KEYS = ['DesertScene', 'RuinsScene', 'StormScene', 'PyramidScene', 'GameScene'];

// ESC로 열고 닫는 일시정지 메뉴 오버레이. 실제 메뉴 목록/버튼은 PauseMenuUI에 위임한다.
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
    // 현재 활성 씬이 일시정지 가능한 게임플레이 씬이 아니면 무시한다.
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
    // 실제 저장 로직은 이 이벤트를 구독하는 쪽(게임플레이 씬 등)에 위임한다.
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

    // 멈춰있던 게임플레이 씬과 HUD를 완전히 정지시키고 타이틀로 돌아간다.
    if (pausedKey) this.scene.stop(pausedKey);
    this.scene.stop('UIScene');
    this.scene.start('MenuScene');
    this.scene.stop();
  }
}
