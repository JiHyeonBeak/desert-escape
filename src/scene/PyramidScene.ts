import Phaser from 'phaser';
import { Player } from '../object/Player';
import { Statue } from '../object/Statue';
import { Rock } from '../object/Rock';
import { PuzzleManager } from '../system/PuzzleManager';
import { InventoryManager } from '../system/InventoryManager';
import { GameState } from '../system/GameState';
import { Dialogue } from '../ui/Dialogue';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

export class PyramidScene extends Phaser.Scene {
  private player!: Player;
  private puzzle!: PuzzleManager;
  private dialogue!: Dialogue;

  constructor() {
    super({ key: 'PyramidScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'PyramidScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x3d3428).setOrigin(0);

    this.player = new Player(this, 80, this.scale.height / 2);
    this.dialogue = new Dialogue(this);

    const rock = new Rock(this, 400, 300);
    this.physics.add.collider(this.player, rock);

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

    statuePositions.forEach((pos, index) => {
      const statue = new Statue(this, pos.x, pos.y);
      statue.on('pointerdown', () => {
        statue.activate();
        this.puzzle.solve(`statue-${index + 1}`);
      });
    });

    ensureOverlayScenes(this);
  }

  update(): void {
    this.player.update();
    emitPlayerCompassState(this.player.x, this.player.y, this.player.getFacingAngleDeg());
  }
}
