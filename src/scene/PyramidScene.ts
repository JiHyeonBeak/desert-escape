import Phaser from 'phaser';
import { PlayerManager } from '../managers/PlayerManager';
import { Statue } from '../object/Statue';
import { Rock } from '../object/Rock';
import { PuzzleManager } from '../system/PuzzleManager';
import { InventoryManager } from '../system/InventoryManager';
import { GameState } from '../system/GameState';
import { Dialogue } from '../ui/Dialogue';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

const PLAYER_WALK_SPEED = 200;
const PLAYER_SPRINT_MULTIPLIER = 1.6;

// 마지막 던전. 조각상 3개를 모두 활성화하면 '태양의 열쇠'를 얻고 EndingScene으로 이동한다.
export class PyramidScene extends Phaser.Scene {
  private playerManager!: PlayerManager;
  private puzzle!: PuzzleManager;
  private dialogue!: Dialogue;

  constructor() {
    super({ key: 'PyramidScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'PyramidScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x3d3428).setOrigin(0);

    this.playerManager = new PlayerManager(this, {
      movement: { walkSpeed: PLAYER_WALK_SPEED, sprintMultiplier: PLAYER_SPRINT_MULTIPLIER },
    });
    const player = this.playerManager.spawnLocalPlayer(80, this.scale.height / 2);
    this.dialogue = new Dialogue(this);

    // 통과하지 못하고 우회해야 하는 장애물 바위.
    const rock = new Rock(this, 400, 300);
    this.physics.add.collider(player, rock);

    this.puzzle = new PuzzleManager();
    this.puzzle.register('statue-1');
    this.puzzle.register('statue-2');
    this.puzzle.register('statue-3');
    this.puzzle.onPuzzleComplete(() => {
      InventoryManager.getInstance().addItem({ id: 'sun-key', name: '태양의 열쇠' });
      this.dialogue.show('태양의 열쇠를 손에 넣었다!');
      this.scene.start('EndingScene');
    });

    const statuePositions = [
      { x: 200, y: 150 },
      { x: 500, y: 150 },
      { x: 350, y: 400 },
    ];

    // 조각상 3개를 배치하고, 각각 클릭하면 해당 퍼즐 조각을 해결 처리한다.
    statuePositions.forEach((pos, index) => {
      const statue = new Statue(this, pos.x, pos.y);
      statue.on('pointerdown', () => {
        statue.activate();
        this.puzzle.solve(`statue-${index + 1}`);
      });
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
