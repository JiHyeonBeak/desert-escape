import Phaser from 'phaser';

// Scenes launched once per game session and kept running on top of whichever
// gameplay scene (DesertScene/RuinsScene/StormScene/PyramidScene) is active.
const OVERLAY_SCENE_KEYS = ['UIScene', 'PauseMenuScene'];

export function ensureOverlayScenes(scene: Phaser.Scene): void {
  OVERLAY_SCENE_KEYS.forEach((key) => {
    if (scene.scene.isActive(key)) {
      scene.scene.bringToTop(key);
    } else {
      scene.scene.launch(key);
    }
  });
}
