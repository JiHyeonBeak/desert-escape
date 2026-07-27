import { PlayerInputState } from '../input/InputManager';

export interface MovementConfig {
  readonly walkSpeed: number;
  readonly sprintMultiplier: number;
}

export interface MovementResult {
  readonly velocityX: number;
  readonly velocityY: number;
  readonly isMoving: boolean;
  readonly isSprinting: boolean;
}

/**
 * Pure translation from semantic input to an Arcade-Physics velocity vector
 * (px/second). No Scene/Sprite/Body dependency, so it's usable in isolation
 * and reusable for any entity fed a PlayerInputState-shaped input.
 *
 * Velocity is expressed in px/second and handed straight to
 * body.setVelocity() — Arcade Physics multiplies it by (delta / 1000)
 * internally every physics step. Nothing here touches `delta`; doing so
 * would double-apply the time factor and make speed frame-rate dependent.
 */
export class MovementSystem {
  constructor(private readonly config: MovementConfig) {}

  computeVelocity(input: PlayerInputState): MovementResult {
    const isMoving = input.moveX !== 0 || input.moveY !== 0;
    const isSprinting = isMoving && input.sprint;

    const [dirX, dirY] = this.normalize(input.moveX, input.moveY);
    const speed = this.config.walkSpeed * (isSprinting ? this.config.sprintMultiplier : 1);

    return {
      velocityX: dirX * speed,
      velocityY: dirY * speed,
      isMoving,
      isSprinting,
    };
  }

  private normalize(x: number, y: number): [number, number] {
    if (x === 0 || y === 0) return [x, y];
    const length = Math.sqrt(x * x + y * y);
    return [x / length, y / length];
  }
}
