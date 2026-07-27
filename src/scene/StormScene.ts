import Phaser from 'phaser';
import { Player } from '../object/Player';
import { SandPile } from '../object/SandPile';
import { WeatherManager } from '../system/WeatherManager';
import { GameState } from '../system/GameState';
import { Popup } from '../ui/Popup';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

export class StormScene extends Phaser.Scene {
  private player!: Player;
  private weather!: WeatherManager;
  private popup!: Popup;

  constructor() {
    super({ key: 'StormScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'StormScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0xa88a5c).setOrigin(0);

    this.player = new Player(this, this.scale.width / 2, this.scale.height / 2);
    this.popup = new Popup(this);

    this.weather = new WeatherManager(this);
    this.weather.set('sandstorm');

    const pile = new SandPile(this, 500, 300);
    pile.on('sandpile-cleared', () => {
      this.popup.show('숨겨진 통로를 발견했다!');
      this.scene.start('PyramidScene');
    });

    this.events.once('shutdown', () => this.weather.destroy());

    ensureOverlayScenes(this);
  }

  update(): void {
    this.player.update();
    emitPlayerCompassState(this.player.x, this.player.y, this.player.getFacingAngleDeg());
  }
}
