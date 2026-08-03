import Phaser from 'phaser';

// 게임 세션 동안 한 번 실행되면 계속 떠 있어야 하는 오버레이 씬들.
// 게임플레이 씬(DesertScene/RuinsScene/StormScene/PyramidScene)이 바뀌어도
// HUD와 일시정지 메뉴는 유지되어야 하므로 별도 씬으로 분리되어 있다.
const OVERLAY_SCENE_KEYS = ['UIScene', 'PauseMenuScene'];

// 게임플레이 씬의 create()에서 호출한다. 이미 실행 중이면 화면 맨 위로만 올리고,
// 아직 실행되지 않았다면 새로 launch해서 켠다.
export function ensureOverlayScenes(scene: Phaser.Scene): void {
  OVERLAY_SCENE_KEYS.forEach((key) => {
    if (scene.scene.isActive(key)) {
      scene.scene.bringToTop(key);
    } else {
      scene.scene.launch(key);
    }
  });
}
