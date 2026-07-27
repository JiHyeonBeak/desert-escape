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

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.playerManager.destroy();
      EventBus.emit(CompassEvent.MarkerRemove, OASIS_MARKER_ID);
    });

    // ensureOverlayScenes launches UIScene, but Phaser queues scene launches
    // for the *next* tick — UIScene.create() (where compass listeners get
    // registered) hasn't run yet at this point in the current create().
    // Seeding the demo marker here would emit into the void and be lost.
    ensureOverlayScenes(this);
  }

  update(): void {
    this.playerManager.update();

    const player = this.playerManager.getLocalPlayer();
    if (!player) return;

    emitPlayerCompassState(player.x, player.y, player.getFacingAngleDeg());

    // Demo point of interest, proving the marker pipeline end-to-end. Seeded
    // from update() (not create()) so UIScene is guaranteed to already be
    // listening — see the note above ensureOverlayScenes(). Any future
    // system (quests, NPCs, waypoints) can add markers the same way via
    // CompassEvent.MarkerUpsert without knowing UIScene/CompassManager exist.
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
