import Phaser from 'phaser';
import { PlayerManager } from '../managers/PlayerManager';
import { SandPile } from '../object/SandPile';
import { WeatherManager } from '../system/WeatherManager';
import { GameState } from '../system/GameState';
import { Popup } from '../ui/Popup';
import { ensureOverlayScenes } from '../system/OverlayScenes';
import { emitPlayerCompassState } from '../compass/CompassEvents';

const PLAYER_WALK_SPEED = 200;
const PLAYER_SPRINT_MULTIPLIER = 1.6;

// 모래폭풍이 부는 구간. 모래 더미를 파헤치면 숨겨진 통로(PyramidScene)가 열린다.
export class StormScene extends Phaser.Scene {
  private playerManager!: PlayerManager;
  private weather!: WeatherManager;
  private popup!: Popup;

  constructor() {
    super({ key: 'StormScene' });
  }

  create(): void {
    GameState.getInstance().currentSceneKey = 'StormScene';

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0xa88a5c).setOrigin(0);

    this.playerManager = new PlayerManager(this, {
      movement: { walkSpeed: PLAYER_WALK_SPEED, sprintMultiplier: PLAYER_SPRINT_MULTIPLIER },
    });
    this.playerManager.spawnLocalPlayer(this.scale.width / 2, this.scale.height / 2);
    this.popup = new Popup(this);

    // 씬에 들어오자마자 모래폭풍 파티클 연출을 켠다.
    this.weather = new WeatherManager(this);
    this.weather.set('sandstorm');

    const pile = new SandPile(this, 500, 300);
    pile.on('sandpile-cleared', () => {
      this.popup.show('숨겨진 통로를 발견했다!');
      this.scene.start('PyramidScene');
    });

    // 씬 종료 시 날씨 파티클과 플레이어를 함께 정리한다.
    this.events.once('shutdown', () => {
      this.weather.destroy();
      this.playerManager.destroy();
    });

    ensureOverlayScenes(this);
  }

  update(): void {
    this.playerManager.update();

    const player = this.playerManager.getLocalPlayer();
    if (!player) return;

    emitPlayerCompassState(player.x, player.y, player.getFacingAngleDeg());
  }
}
