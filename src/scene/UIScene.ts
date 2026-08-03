import Phaser from 'phaser';
import { EventBus, UIEvent } from '../system/EventBus';
import { PlayerStats, StatSnapshot } from '../system/PlayerStats';
import { InventoryManager } from '../system/InventoryManager';
import { ProgressBar } from '../ui/components/ProgressBar';
import { Hotbar } from '../ui/components/Hotbar';
import { NotificationText } from '../ui/components/NotificationText';
import { CompassManager } from '../compass/CompassManager';
import { CompassComponent } from '../compass/CompassComponent';
import { CompassEvent, CompassMarkerUpsertPayload, CompassPlayerPosition } from '../compass/CompassEvents';

const MARGIN = 16;
const BAR_WIDTH = 160;
const BAR_HEIGHT = 14;
const BAR_GAP = 6;
const COMPASS_Y = 90;
const COMPASS_RADIUS = 40;

// 게임플레이 씬 위에 항상 떠 있는 HUD 오버레이 씬(HP/물/스태미나 바, 나침반, 핫바, 알림).
// 게임플레이 씬과 직접 참조를 주고받지 않고 EventBus를 통해서만 상태를 전달받는다.
export class UIScene extends Phaser.Scene {
  private hpBar!: ProgressBar;
  private waterBar!: ProgressBar;
  private staminaBar!: ProgressBar;
  private compassManager!: CompassManager;
  private compass!: CompassComponent;
  private hotbar!: Hotbar;
  private notification!: NotificationText;

  constructor() {
    super({ key: 'UIScene', active: false });
  }

  create(): void {
    this.hpBar = new ProgressBar(this, {
      x: MARGIN,
      y: MARGIN,
      width: BAR_WIDTH,
      height: BAR_HEIGHT,
      fillColor: 0xe63946,
      icon: '체력',
    });

    this.waterBar = new ProgressBar(this, {
      x: MARGIN,
      y: MARGIN + (BAR_HEIGHT + BAR_GAP),
      width: BAR_WIDTH,
      height: BAR_HEIGHT,
      fillColor: 0x4cc9f0,
      icon: '수분',
    });

    this.staminaBar = new ProgressBar(this, {
      x: MARGIN,
      y: MARGIN + (BAR_HEIGHT + BAR_GAP) * 2,
      width: BAR_WIDTH,
      height: BAR_HEIGHT,
      fillColor: 0xffd166,
      icon: '스태미너',
    });

    this.compassManager = new CompassManager();
    this.compass = new CompassComponent(
      this,
      { x: this.scale.width / 2, y: COMPASS_Y, radius: COMPASS_RADIUS },
      this.compassManager,
    );
    this.hotbar = new Hotbar(this, { x: this.scale.width / 2, y: this.scale.height - 40 });
    this.notification = new NotificationText(this, {
      x: this.scale.width / 2,
      y: this.scale.height - 100,
      width: Math.min(420, this.scale.width - 64),
    });

    // 씬 시작 시점의 스냅샷으로 초기 UI 상태를 맞춘다.
    this.applyStats(PlayerStats.getInstance().getSnapshot());
    this.hotbar.setItems(InventoryManager.getInstance().getItems());

    // 게임플레이 씬에서 벌어지는 상태 변화를 EventBus로 구독해 HUD를 갱신한다.
    EventBus.on(UIEvent.StatsChanged, this.applyStats, this);
    EventBus.on(UIEvent.InventoryChanged, this.hotbar.setItems, this.hotbar);
    EventBus.on(UIEvent.ShowMessage, this.showMessage, this);
    EventBus.on(CompassEvent.HeadingChanged, this.handleHeadingChanged, this);
    EventBus.on(CompassEvent.PlayerPositionChanged, this.handlePlayerPositionChanged, this);
    EventBus.on(CompassEvent.MarkerUpsert, this.handleMarkerUpsert, this);
    EventBus.on(CompassEvent.MarkerRemove, this.handleMarkerRemove, this);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.teardown, this);

    this.layout();
  }

  update(_time: number, delta: number): void {
    this.compass.update(delta);
  }

  private applyStats(stats: StatSnapshot): void {
    this.hpBar.setValue(stats.hp, stats.maxHp);
    this.waterBar.setValue(stats.water, stats.maxWater);
    this.staminaBar.setValue(stats.stamina, stats.maxStamina);
  }

  private showMessage(message: string, duration?: number): void {
    this.notification.show(message, duration);
  }

  private handleHeadingChanged(degrees: number): void {
    this.compassManager.setHeading(degrees);
  }

  private handlePlayerPositionChanged(position: CompassPlayerPosition): void {
    this.compassManager.setPlayerPosition(position.x, position.y);
  }

  private handleMarkerUpsert(config: CompassMarkerUpsertPayload): void {
    this.compassManager.upsertMarker(config);
  }

  private handleMarkerRemove(id: string): void {
    this.compassManager.removeMarker(id);
  }

  // 화면 크기가 바뀔 때마다 HUD 요소들을 다시 중앙/모서리에 맞춰 배치한다.
  private layout(): void {
    const { width, height } = this.scale;

    this.compass.setPosition(width / 2, COMPASS_Y);
    this.hotbar.setPosition(width / 2, height - 40);
    this.notification.reposition(width / 2, height - 100);
  }

  // 씬이 종료될 때 이벤트 구독을 해제해 메모리 누수/중복 구독을 막는다.
  private teardown(): void {
    EventBus.off(UIEvent.StatsChanged, this.applyStats, this);
    EventBus.off(UIEvent.InventoryChanged, this.hotbar.setItems, this.hotbar);
    EventBus.off(UIEvent.ShowMessage, this.showMessage, this);
    EventBus.off(CompassEvent.HeadingChanged, this.handleHeadingChanged, this);
    EventBus.off(CompassEvent.PlayerPositionChanged, this.handlePlayerPositionChanged, this);
    EventBus.off(CompassEvent.MarkerUpsert, this.handleMarkerUpsert, this);
    EventBus.off(CompassEvent.MarkerRemove, this.handleMarkerRemove, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
  }
}
