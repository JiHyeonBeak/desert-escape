import Phaser from 'phaser';
import { PlayerManager } from '../managers/PlayerManager';
import { Lever } from '../object/Lever';
import { Door } from '../object/Door';
import { PuzzleManager } from '../system/PuzzleManager';
import { GameState } from '../system/GameState';
import { EventBus, UIEvent } from '../system/EventBus';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

const PLAYER_WALK_SPEED = 200;
const PLAYER_SPRINT_MULTIPLIER = 1.6;

// 레버 2개를 모두 켜야 문이 열리는 퍼즐 구간. 완료 시 StormScene으로 이동.
export class RuinsScene extends Phaser.Scene {
  private playerManager!: PlayerManager;
  private puzzle!: PuzzleManager;
  private door!: Door;

  constructor() {
    super({ key: 'RuinsScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'RuinsScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x6b5b45).setOrigin(0);

    this.playerManager = new PlayerManager(this, {
      movement: { walkSpeed: PLAYER_WALK_SPEED, sprintMultiplier: PLAYER_SPRINT_MULTIPLIER },
    });
    const player = this.playerManager.spawnLocalPlayer(80, this.scale.height / 2);

    // 두 레버가 모두 켜지면(퍼즐 완료) 문을 해제한다.
    this.puzzle = new PuzzleManager();
    this.puzzle.register('lever-1');
    this.puzzle.register('lever-2');
    this.puzzle.onPuzzleComplete(() => this.door.unlock());

    const lever1 = new Lever(this, 300, 200);
    lever1.on('lever-toggle', (on: boolean) => {
      if (on) this.puzzle.solve('lever-1');
    });

    const lever2 = new Lever(this, 300, 380);
    lever2.on('lever-toggle', (on: boolean) => {
      if (on) this.puzzle.solve('lever-2');
    });

    this.door = new Door(this, this.scale.width - 40, this.scale.height / 2);

    // 문에 닿았을 때: 잠금 해제 상태면 다음 씬으로, 아니면 안내 메시지만 띄운다.
    this.physics.add.overlap(player, this.door, () => {
      if (!this.door.isLocked()) {
        this.scene.start('StormScene');
      } else {
        EventBus.emit(UIEvent.ShowMessage, '문이 잠겨 있다');
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.playerManager.destroy());

    ensureOverlayScenes(this);
  }

  update(): void {
    this.playerManager.update();

    const player = this.playerManager.getLocalPlayer();
    if (!player) return;

    emitPlayerCompassState(player.x, player.y, player.getFacingAngleDeg());
  }
}
