import Phaser from 'phaser';
import { Player } from '../object/Player';
import { Lever } from '../object/Lever';
import { Door } from '../object/Door';
import { PuzzleManager } from '../system/PuzzleManager';
import { GameState } from '../system/GameState';
import { EventBus, UIEvent } from '../system/EventBus';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

export class RuinsScene extends Phaser.Scene {
  private player!: Player;
  private puzzle!: PuzzleManager;
  private door!: Door;

  constructor() {
    super({ key: 'RuinsScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'RuinsScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x6b5b45).setOrigin(0);

    this.player = new Player(this, 80, this.scale.height / 2);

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

    this.physics.add.overlap(this.player, this.door, () => {
      if (!this.door.isLocked()) {
        this.scene.start('StormScene');
      } else {
        EventBus.emit(UIEvent.ShowMessage, '문이 잠겨 있다');
      }
    });

    ensureOverlayScenes(this);
  }

  update(): void {
    this.player.update();
    emitPlayerCompassState(this.player.x, this.player.y, this.player.getFacingAngleDeg());
  }
}
