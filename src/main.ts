import Phaser from 'phaser';
import { BootScene } from './scene/BootScene';
import { MenuScene } from './scene/MenuScene';
import { DesertScene } from './scene/DesertScene';
import { RuinsScene } from './scene/RuinsScene';
import { StormScene } from './scene/StormScene';
import { PyramidScene } from './scene/PyramidScene';
import { EndingScene } from './scene/EndingScene';
import { UIScene } from './scene/UIScene';
import { PauseMenuScene } from './scene/PauseMenuScene';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 960,
  height: 540,
  backgroundColor: '#111111',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [
    BootScene,
    MenuScene,
    DesertScene,
    RuinsScene,
    StormScene,
    PyramidScene,
    EndingScene,
    UIScene,
    PauseMenuScene,
    GameScene,
  ],
};

new Phaser.Game(config);
