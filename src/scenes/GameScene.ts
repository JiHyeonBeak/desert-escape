import Phaser from 'phaser';
import { GameState } from '../system/GameState';
import { EventBus } from '../system/EventBus';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { PlayerManager } from '../managers/PlayerManager';
import { CompassEvent, emitPlayerCompassState } from '../compass/CompassEvents';

const WORLD_BACKGROUND_COLOR = 0xd9a066;
const PLAYER_WALK_SPEED = 200;
const PLAYER_SPRINT_MULTIPLIER = 1.6;
const OASIS_MARKER_ID = 'demo-oasis';

// 나침반 시스템(마커/방위각 파이프라인)을 검증하기 위한 독립 데모 씬.
// main.ts의 씬 목록에 다른 게임플레이 씬들과 별도로 등록되어 있다.
export class GameScene extends Phaser.Scene {
  private playerManager!: PlayerManager;
  private hasSeededDemoMarker = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'GameScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, WORLD_BACKGROUND_COLOR).setOrigin(0);
    this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);

    this.playerManager = new PlayerManager(this, {
      movement: {
        walkSpeed: PLAYER_WALK_SPEED,
        sprintMultiplier: PLAYER_SPRINT_MULTIPLIER,
      },
    });

    this.playerManager.spawnLocalPlayer(this.scale.width / 2, this.scale.height / 2);

    // 씬 종료 시 플레이어를 정리하고, 이 씬이 만든 데모 마커도 나침반에서 제거한다.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.playerManager.destroy();
      EventBus.emit(CompassEvent.MarkerRemove, OASIS_MARKER_ID);
    });

    // ensureOverlayScenes는 UIScene을 launch하지만, Phaser는 씬 실행을
    // "다음 틱"으로 미뤄서 처리한다 — 즉 지금 이 create() 시점에는 아직
    // UIScene.create()(나침반 리스너가 등록되는 곳)가 실행되지 않은 상태다.
    // 여기서 데모 마커를 emit하면 아무도 듣지 않는 상태로 이벤트가 사라진다.
    ensureOverlayScenes(this);
  }

  update(): void {
    this.playerManager.update();

    const player = this.playerManager.getLocalPlayer();
    if (!player) return;

    emitPlayerCompassState(player.x, player.y, player.getFacingAngleDeg());

    // 마커 파이프라인이 끝까지 동작하는지 보여주는 데모용 관심 지점(오아시스).
    // create()가 아니라 update()에서 시딩하는 이유는 위 ensureOverlayScenes()
    // 주석 참고 — 이 시점에는 UIScene이 이미 구독을 마쳤다고 보장할 수 있다.
    // 앞으로 퀘스트/NPC/웨이포인트 등 어떤 시스템이든 UIScene이나 CompassManager의
    // 존재를 몰라도 CompassEvent.MarkerUpsert만으로 같은 방식으로 마커를 추가할 수 있다.
    if (!this.hasSeededDemoMarker) {
      this.hasSeededDemoMarker = true;
      EventBus.emit(CompassEvent.MarkerUpsert, {
        id: OASIS_MARKER_ID,
        x: this.scale.width / 2 + 300,
        y: this.scale.height / 2 - 150,
        icon: 'star',
        color: 0x4cc9f0,
        priority: 5,
      });
    }
  }
}
