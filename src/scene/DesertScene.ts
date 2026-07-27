import Phaser from 'phaser';
import { Player } from '../object/Player';
import { GameState } from '../system/GameState';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

export class DesertScene extends Phaser.Scene {
  private player!: Player;

  constructor() {
    super({ key: 'DesertScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'DesertScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0xd9a066).setOrigin(0);

    this.player = new Player(this, this.scale.width / 2, this.scale.height / 2);

    const exit = this.add.zone(this.scale.width - 20, this.scale.height / 2, 40, 120);
    this.physics.add.existing(exit, true);
    this.physics.add.overlap(this.player, exit, () => this.scene.start('RuinsScene'));

    ensureOverlayScenes(this);
  }

  update(): void {
    this.player.update();
    emitPlayerCompassState(this.player.x, this.player.y, this.player.getFacingAngleDeg());
  }
}
