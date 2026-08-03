import Phaser from 'phaser';
import { InputProvider, InputManager } from '../input/InputManager';
import { MovementSystem, MovementConfig } from '../systems/MovementSystem';
import { PlayerStatsController, PlayerStatBlock, DEFAULT_PLAYER_STATS } from '../types/PlayerStats';

export enum PlayerAnimationState {
  Idle = 'idle',
  Walk = 'walk',
  Run = 'run',
  Interact = 'interact',
  Hurt = 'hurt',
}

/**
 * 앞으로 스프라이트 애니메이션을 재생할 확장 지점. Player는 구체적인 애니메이션
 * 시스템이 아니라 이 추상화에 의존한다(의존성 역전). 그래서 나중에
 * AnimationStateMachine이 이 인터페이스를 구현해 생성자에 넘기기만 하면 되고
 * Player 자체는 전혀 바뀔 필요가 없다.
 */
export interface AnimationController {
  transitionTo(state: PlayerAnimationState): void;
}

/** 실제 AnimationStateMachine이 생기기 전까지 쓰는 기본값(아무 동작도 하지 않음). */
export class NullAnimationController implements AnimationController {
  transitionTo(): void {
    // 의도적으로 비워둠: 아직 로드된 스프라이트시트/애니메이션이 없다.
  }
}

/** 앞으로 만들어질 장비 시스템을 위한 확장 지점. */
export interface PlayerEquipmentSlots {
  tool?: string;
  weapon?: string;
}

export interface PlayerConfig {
  readonly movement: MovementConfig;
  readonly stats?: PlayerStatBlock;
  readonly inputProvider?: InputProvider;
  readonly animationController?: AnimationController;
}

/** 앞으로 SaveManager와 연동할 때 쓸 확장 지점. */
export interface PlayerSaveData {
  x: number;
  y: number;
  stats: Readonly<PlayerStatBlock>;
}

const PLACEHOLDER_TEXTURE_KEY = 'entity-player-placeholder';
const PLACEHOLDER_SIZE = 32;

// 입력(InputManager) → 이동(MovementSystem) → 스탯(PlayerStatsController)이
// 계층으로 분리된 신규 플레이어 구현. PlayerManager를 통해서만 생성된다.
export class Player extends Phaser.Physics.Arcade.Sprite {
  readonly stats: PlayerStatsController;

  /** 확장 지점: 장비 시스템이 생기면 채워질 필드. */
  equipment: PlayerEquipmentSlots = {};

  private readonly inputProvider: InputProvider;
  private readonly movementSystem: MovementSystem;
  private readonly animationController: AnimationController;
  private currentAnimationState: PlayerAnimationState = PlayerAnimationState.Idle;

  // 탑다운 게임에는 별도의 "시선" 입력이 없으므로, 바라보는 방향은 마지막으로
  // 0이 아니었던 이동 방향에서 유도한다(나침반 방위각 기준: 0=북쪽/위, 시계방향).
  // GameScene을 통해 나침반 시스템이 이 값을 사용한다.
  private facingAngleDeg = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, config: PlayerConfig) {
    Player.ensureTexture(scene);
    super(scene, x, y, PLACEHOLDER_TEXTURE_KEY);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);

    this.inputProvider = config.inputProvider ?? new InputManager(scene);
    this.movementSystem = new MovementSystem(config.movement);
    this.animationController = config.animationController ?? new NullAnimationController();
    this.stats = new PlayerStatsController(config.stats ?? { ...DEFAULT_PLAYER_STATS });
  }

  update(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const input = this.inputProvider.getState();
    const movement = this.movementSystem.computeVelocity(input);

    body.setVelocity(movement.velocityX, movement.velocityY);

    if (movement.isMoving) {
      this.facingAngleDeg = Player.velocityToBearing(movement.velocityX, movement.velocityY);
    }

    // 확장 지점: 스프린트 시 스태미나 소모. MovementSystem이 매 프레임
    // isSprinting 여부를 이미 알려주므로, 나중에 StaminaSystem이 여기에 이렇게 연결하면 된다:
    //   if (movement.isSprinting) this.stats.modify('stamina', -drainPerSecond * (delta / 1000));
    // 사양상 아직 미구현 — 현재는 스프린트해도 스태미나가 줄지 않는다.

    this.updateAnimationState(movement.isMoving, movement.isSprinting);
  }

  getFacingAngleDeg(): number {
    return this.facingAngleDeg;
  }

  /** 확장 지점: 앞으로 만들어질 인터랙션 시스템용. */
  interact(): void {
    this.animationController.transitionTo(PlayerAnimationState.Interact);
  }

  /** 확장 지점: 앞으로 만들어질 체력/전투 시스템용. */
  takeDamage(amount: number): void {
    this.stats.modify('hp', -amount);
    this.animationController.transitionTo(PlayerAnimationState.Hurt);
  }

  /** 확장 지점: 앞으로 SaveManager와 연동할 때 사용. */
  toSaveData(): PlayerSaveData {
    return { x: this.x, y: this.y, stats: this.stats.getSnapshot() };
  }

  // 이동/스프린트 상태에 따라 애니메이션 상태를 계산하고, 실제로 바뀌었을 때만 전환을 요청한다.
  private updateAnimationState(isMoving: boolean, isSprinting: boolean): void {
    const next = !isMoving
      ? PlayerAnimationState.Idle
      : isSprinting
        ? PlayerAnimationState.Run
        : PlayerAnimationState.Walk;

    if (next === this.currentAnimationState) return;
    this.currentAnimationState = next;
    this.animationController.transitionTo(next);
  }

  // 속도 벡터를 나침반 방위각(0=북쪽, 시계방향)으로 변환.
  // 수학 좌표계(동쪽=0, 반시계) → 나침반 좌표계로 바꾸기 위해 +90도 회전 후 정규화한다.
  private static velocityToBearing(vx: number, vy: number): number {
    const angleRad = Math.atan2(vy, vx);
    const angleDeg = (angleRad * 180) / Math.PI;
    return ((angleDeg + 90) % 360 + 360) % 360;
  }

  // 아직 실제 스프라이트 에셋이 없으므로, 코드로 노란 사각형 placeholder
  // 텍스처를 한 번만 생성해 재사용한다.
  private static ensureTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists(PLACEHOLDER_TEXTURE_KEY)) return;

    const graphics = scene.add.graphics();
    graphics.fillStyle(0xffd166, 1);
    graphics.fillRect(0, 0, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE);
    graphics.lineStyle(2, 0x1a1a1a, 1);
    graphics.strokeRect(1, 1, PLACEHOLDER_SIZE - 2, PLACEHOLDER_SIZE - 2);
    graphics.generateTexture(PLACEHOLDER_TEXTURE_KEY, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE);
    graphics.destroy();
  }
}
