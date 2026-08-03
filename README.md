# desert-escape

Phaser 3 + TypeScript + Vite로 만든 탑다운 사막 탈출 게임.

## 실행

```bash
npm run dev       # 개발 서버 (Vite)
npm run build     # tsc -b (타입체크) 후 프로덕션 빌드
npm run preview   # 빌드 결과 미리보기
```

## 폴더 구조

```
src/
├── main.ts              # Phaser.Game 생성, 모든 씬 등록
├── scene/                # 게임 흐름을 구성하는 씬들
├── scenes/               # GameScene — 나침반 데모 씬
├── object/                # 필드 인터랙션 오브젝트 (Rock/Door/Statue/Lever/SandPile)
├── entities/              # Player
├── managers/              # PlayerManager (씬 ↔ Player 파사드)
├── systems/                # MovementSystem (입력 → 속도 변환, 순수 함수형)
├── input/                  # InputManager (키보드 → 의미론적 입력 상태)
├── types/                  # PlayerStatsController 등 Player 보조 타입
├── system/                 # 전역 싱글턴 매니저 + EventBus
├── compass/                 # 나침반/미니맵 시스템
└── ui/                      # HUD, 다이얼로그, 인벤토리 등 화면 오버레이
```

모든 게임플레이 씬은 `Player`를 직접 생성하지 않고 `PlayerManager`(`managers/PlayerManager.ts`)를 통해 스폰한다. Player 본체는 입력(`input/InputManager.ts`)·이동(`systems/MovementSystem.ts`)·스탯(`types/PlayerStats.ts`)이 계층으로 분리된 `entities/Player.ts` 구현이며, 과거에 있던 `object/Player.ts`(레거시, 계층 분리 없이 방향키를 직접 읽던 구현)는 전체 씬을 신규 아키텍처로 이관하며 제거했다.

## 씬 흐름

```
BootScene → MenuScene → DesertScene → RuinsScene → StormScene → PyramidScene → EndingScene
                              ↑ (Continue)
GameScene (나침반 시스템 검증용 독립 진입 씬)
```

- **BootScene**: 로딩 바 표시 (`preload()`에 실제 에셋 로딩은 TODO), 완료 후 `MenuScene`으로 이동.
- **MenuScene**: 타이틀 화면. `SaveManager.hasSave()`가 true면 "Continue" 버튼 노출.
- **DesertScene / RuinsScene / StormScene / PyramidScene**: 실제 플레이 가능한 필드. 각 씬은 `PlayerManager`로 로컬 플레이어를 스폰하고, `overlap` 존(zone)을 통해 다음 씬으로 전환.
- **EndingScene**: 엔딩 화면, "Menu로" 클릭 시 `SaveManager.clear()` + `GameState.reset()` 후 `MenuScene`으로.
- **GameScene** (`scenes/GameScene.ts`): 나침반 시스템(오아시스 마커 데모)을 검증하기 위한 별도 씬. `PlayerManager` 사용은 다른 게임플레이 씬과 동일.
- **UIScene / PauseMenuScene**: 게임플레이 씬 위에 항상 떠 있는 오버레이 씬. `system/OverlayScenes.ts`의 `ensureOverlayScenes(scene)`을 게임플레이 씬의 `create()`에서 호출하면 두 씬을 실행/최상단으로 올린다.

## 시스템 레이어 (`src/system/`)

씬과 무관하게 전역으로 쓰이는 싱글턴/유틸리티. 대부분 상태 변경 시 `EventBus`로 이벤트를 쏘고, UI는 이를 구독해 갱신한다.

| 모듈 | 역할 | 주요 인터페이스 |
|---|---|---|
| `EventBus.ts` | 전역 이벤트 버스 (`Phaser.Events.EventEmitter` 인스턴스) | `UIEvent.StatsChanged \| InventoryChanged \| ShowMessage` |
| `GameState.ts` | 현재 씬 키, 진행 플래그 저장 (싱글턴) | `getInstance()`, `setFlag/hasFlag`, `reset()` |
| `PlayerStats.ts` | (레거시) 플레이어 HP/물/스태미나 싱글턴 | `getInstance()`, `damage/heal/drainWater/drainStamina`, `getSnapshot()` |
| `InventoryManager.ts` | 인벤토리 싱글턴 | `addItem/removeItem/hasItem/getItems`, `clear()` |
| `SaveManager.ts` | `localStorage` 기반 저장/불러오기 | `save() / load() / hasSave() / clear()` (모두 static) |
| `PuzzleManager.ts` | 퍼즐 조각 등록·완료 판정 (씬별 인스턴스) | `register/solve/isSolved/isComplete`, `onPuzzleComplete(cb)` |
| `WeatherManager.ts` | 파티클 기반 날씨 연출 (씬별 인스턴스) | `set('clear'\|'sandstorm'\|'wind')`, `getCurrent()`, `destroy()` |
| `OverlayScenes.ts` | `UIScene`/`PauseMenuScene`을 항상 실행 상태로 유지 | `ensureOverlayScenes(scene)` |
| `PauseMenuEvents.ts` | 일시정지 메뉴 이벤트 키 상수 | `PauseMenuEvent.Opened \| Closed \| SaveGame \| LoadGame` |

## 플레이어 아키텍처 (`entities/`, `managers/`, `systems/`, `input/`, `types/`)

책임을 계층별로 분리한 구조. 모든 게임플레이 씬이 이 구조를 통해서만 플레이어를 생성한다:

```
InputManager (input/)        → 키보드를 의미론적 상태로 변환 (moveX, moveY, sprint)
        ↓ PlayerInputState
MovementSystem (systems/)    → 입력을 px/s 속도 벡터로 변환 (순수 함수, Phaser Scene 비의존)
        ↓ MovementResult
Player (entities/)           → Arcade Sprite. 입력·이동·스탯·애니메이션 상태를 조합
        ↑
PlayerManager (managers/)    → GameScene이 Player를 직접 생성하지 않고 이 파사드를 통해 spawn/조회
```

- `InputProvider` 인터페이스 덕분에 향후 원격/AI 입력 공급자를 꽂을 수 있음.
- `AnimationController` 인터페이스는 아직 `NullAnimationController`(no-op)만 존재 — 스프라이트 애니메이션 붙일 확장 지점.
- `PlayerStatsController`(`types/PlayerStats.ts`)는 `system/PlayerStats.ts`(싱글턴)와 달리 **인스턴스 스코프**라 향후 멀티플레이어에서 플레이어별 스탯을 독립적으로 가질 수 있음.
- `PlayerManager`는 id로 플레이어를 관리하므로(`spawnLocalPlayer`는 내부적으로 고정 id `'local'` 사용) 멀티플레이어 확장 시 `spawn(id, x, y)`만 추가 호출하면 됨.

## 나침반 시스템 (`src/compass/`)

모든 게임플레이 씬이 공용으로 쓰는 미니맵 나침반. Phaser 의존 계층과 순수 데이터 계층이 분리되어 있다.

```
Player.update()
  → emitPlayerCompassState(x, y, facingAngleDeg)   [CompassEvents.ts]
  → EventBus.emit(CompassEvent.HeadingChanged / PlayerPositionChanged)
      → UIScene이 구독 → CompassManager (데이터: heading, markers, bearing 계산)
          → CompassComponent (표현: 화면 상단 원형 다이얼 렌더링)
```

| 모듈 | 역할 |
|---|---|
| `CompassMarker.ts` | 나침반에 표시될 포인트(오아시스, 퀘스트 등) 데이터 클래스 |
| `CompassManager.ts` | 마커 저장소 + 플레이어 위치/heading 기준 방위각(bearing) 계산. Phaser 비의존 |
| `CompassComponent.ts` | `Phaser.GameObjects.Container`. 원형 다이얼에 방위(N/E/S/W)와 마커를 회전 애니메이션과 함께 그림 |
| `CompassEvents.ts` | `EventBus` 기반 이벤트 키 + `emitPlayerCompassState()` 헬퍼 (모든 게임플레이 씬이 매 프레임 호출) |

마커 추가/제거는 어디서든 `EventBus.emit(CompassEvent.MarkerUpsert, config)` / `MarkerRemove(id)`만 호출하면 되고, `UIScene`이 이를 구독해 `CompassManager`에 반영한다.

## UI 레이어 (`src/ui/`)

모두 `Phaser.GameObjects.Container` 기반, `UIScene`(오버레이)에서 조립됨.

- **`components/ProgressBar.ts`**: HP/물/스태미나 게이지 바. `UIScene`이 `UIEvent.StatsChanged` 구독 시 `setValue()`로 갱신.
- **`components/Hotbar.ts`**: 인벤토리 아이템 슬롯 바. `UIEvent.InventoryChanged` 구독.
- **`components/NotificationText.ts`**: 화면 하단 임시 메시지. `UIEvent.ShowMessage` 구독.
- **`components/PauseMenuUI.ts` / `PauseMenuButton.ts`**: `PauseMenuScene` 전용 메뉴 리스트(방향키 이동 + Enter 확정).
- **`Inventory.ts`**: 인벤토리 전체 목록 팝업(토글형), `InventoryManager.getItems()`를 직접 조회.
- **`Dialogue.ts`**: 하단 대사창. `show(lines)`로 큐에 넣고 `advance()`로 한 줄씩 진행.
- **`Popup.ts`**: 화면 중앙 일시 알림 박스. `show(message, duration)` 후 자동 `hide()`.

## 게임 오브젝트 (`src/object/`)

게임플레이 씬이 사용하는 상호작용 가능한 필드 오브젝트 (Player 제외).

| 클래스 | 베이스 | 핵심 동작 |
|---|---|---|
| `Rock.ts` | `Arcade.Sprite` | `setImmovable(true)`인 정적 장애물 |
| `Door.ts` | `Arcade.Sprite` | `locked` 상태 보유, `unlock()` / `open()` |
| `Statue.ts` | `GameObjects.Sprite` | 클릭 시 `activate()`, 1회성 |
| `Lever.ts` | `GameObjects.Sprite` | 클릭 시 `toggle()`, `'lever-toggle'` 이벤트 발생 |
| `SandPile.ts` | `GameObjects.Sprite` | 클릭 시 `dig()` → `'sandpile-cleared'` 이벤트 후 자기 자신 `destroy()` |

## 알려진 상태

- 텍스처(`'rock'`, `'door'` 등)는 아직 `BootScene.preload()`에서 실제로 로드되지 않는 placeholder 키. `entities/Player.ts`는 예외적으로 코드에서 그래픽을 직접 생성해 텍스처를 만든다(`ensureTexture`).
- 스프린트 스태미나 소모, 인터랙션 시스템, 장비 시스템 등은 `entities/Player.ts`에 확장 지점(주석 `Extension point`)만 마련되어 있고 아직 미구현.
- HUD의 HP/물/스태미나 바(`UIScene`)는 여전히 `system/PlayerStats.ts` 싱글턴의 초기값으로 표시된다. `entities/Player.ts`의 `PlayerStatsController`(인스턴스 스코프)가 실제 값을 갖고 있지만, 현재 어떤 씬도 `player.stats`를 갱신하는 로직(데미지, 갈증 등)을 호출하지 않아 두 값이 아직 연결되어 쓰이지 않는다.
