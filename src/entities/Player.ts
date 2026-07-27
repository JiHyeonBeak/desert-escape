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
 * Extension point for future sprite animation playback. Player depends on
 * this abstraction (Dependency Inversion), not a concrete animation system,
 * so a future AnimationStateMachine can implement it and be passed into the
 * constructor without any change to Player itself.
 */
export interface AnimationController {
  transitionTo(state: PlayerAnimationState): void;
}

/** Default used until a real AnimationStateMachine exists. */
export class NullAnimationController implements AnimationController {
  transitionTo(): void {
    // Intentionally empty: no spritesheet/animations are loaded yet.
  }
}

/** Extension point for a future Equipment system. */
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

/** Extension point for a future SaveManager integration. */
export interface PlayerSaveData {
  x: number;
  y: number;
  stats: Readonly<PlayerStatBlock>;
}

const PLACEHOLDER_TEXTURE_KEY = 'entity-player-placeholder';
const PLACEHOLDER_SIZE = 32;

export class Player extends Phaser.Physics.Arcade.Sprite {
  readonly stats: PlayerStatsController;

  /** Extension point: populated once an Equipment system exists. */
  equipment: PlayerEquipmentSlots = {};

  private readonly inputProvider: InputProvider;
  private readonly movementSystem: MovementSystem;
  private readonly animationController: AnimationController;
  private currentAnimationState: PlayerAnimationState = PlayerAnimationState.Idle;

  // Top-down games have no separate "look" input, so facing direction is
  // derived from the last non-zero movement direction (compass bearing:
  // 0 = North/up, clockwise). Consumed by the Compass system via GameScene.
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

    // Extension point: sprint stamina drain. MovementSystem already reports
    // isSprinting every frame; a future StaminaSystem hooks in here, e.g.:
    //   if (movement.isSprinting) this.stats.modify('stamina', -drainPerSecond * (delta / 1000));
    // Left unimplemented per spec — sprinting does not yet cost stamina.

    this.updateAnimationState(movement.isMoving, movement.isSprinting);
  }

  getFacingAngleDeg(): number {
    return this.facingAngleDeg;
  }

  /** Extension point for a future InteractionSystem. */
  interact(): void {
    this.animationController.transitionTo(PlayerAnimationState.Interact);
  }

  /** Extension point for a future Health system. */
  takeDamage(amount: number): void {
    this.stats.modify('hp', -amount);
    this.animationController.transitionTo(PlayerAnimationState.Hurt);
  }

  /** Extension point for a future SaveManager integration. */
  toSaveData(): PlayerSaveData {
    return { x: this.x, y: this.y, stats: this.stats.getSnapshot() };
  }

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

  private static velocityToBearing(vx: number, vy: number): number {
    const angleRad = Math.atan2(vy, vx);
    const angleDeg = (angleRad * 180) / Math.PI;
    return ((angleDeg + 90) % 360 + 360) % 360;
  }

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
