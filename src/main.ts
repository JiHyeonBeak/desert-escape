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

// Phaser 게임 인스턴스 설정. 여기 등록된 순서가 씬의 초기 우선순위가 되며,
// 실제 시작 씬은 BootScene(맨 처음 항목)이다.
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app', // index.html의 #app 요소에 캔버스를 붙인다.
  width: 960,
  height: 540,
  backgroundColor: '#111111',
  scale: {
    // 창 크기에 맞춰 캔버스 자체를 다시 그리는 방식(고정 비율 없음).
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 }, // 탑다운 게임이라 중력은 사용하지 않는다.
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
