import Phaser from 'phaser';
import { PlayerManager } from '../managers/PlayerManager';
import { GameState } from '../system/GameState';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

const PLAYER_WALK_SPEED = 200;
const PLAYER_SPRINT_MULTIPLIER = 1.6;

// 스토리의 첫 무대. 화면 오른쪽 끝의 존(zone)에 닿으면 RuinsScene으로 넘어간다.
export class DesertScene extends Phaser.Scene {
  private playerManager!: PlayerManager;

  constructor() {
    super({ key: 'DesertScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'DesertScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0xd9a066).setOrigin(0);

    // Player를 직접 생성하지 않고 PlayerManager를 통해 스폰한다.
    this.playerManager = new PlayerManager(this, {
      movement: { walkSpeed: PLAYER_WALK_SPEED, sprintMultiplier: PLAYER_SPRINT_MULTIPLIER },
    });
    const player = this.playerManager.spawnLocalPlayer(this.scale.width / 2, this.scale.height / 2);

    // 화면 밖 눈에 보이지 않는 물리 존. 플레이어가 겹치면 다음 씬으로 전환.
    const exit = this.add.zone(this.scale.width - 20, this.scale.height / 2, 40, 120);
    this.physics.add.existing(exit, true);
    this.physics.add.overlap(player, exit, () => this.scene.start('RuinsScene'));

    // 씬이 종료될 때 플레이어 인스턴스를 함께 정리한다.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.playerManager.destroy());

    // HUD(UIScene)와 일시정지 메뉴가 항상 떠 있도록 보장.
    ensureOverlayScenes(this);
  }

  update(): void {
    this.playerManager.update();

    const player = this.playerManager.getLocalPlayer();
    if (!player) return;

    // 매 프레임 나침반 시스템에 플레이어의 위치/방향을 알려준다.
    emitPlayerCompassState(player.x, player.y, player.getFacingAngleDeg());
  }
}
