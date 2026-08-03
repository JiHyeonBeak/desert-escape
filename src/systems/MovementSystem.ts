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
 * 의미 단위 입력을 Arcade Physics 속도 벡터(px/초)로 변환하는 순수 로직.
 * Scene/Sprite/Body에 의존하지 않으므로 독립적으로 테스트하거나,
 * PlayerInputState 형태의 입력을 받는 어떤 엔티티에든 재사용할 수 있다.
 *
 * 속도는 px/초 단위로 계산되어 body.setVelocity()에 그대로 전달된다 —
 * Arcade Physics가 매 물리 스텝마다 내부적으로 (delta / 1000)을 곱해준다.
 * 여기서 delta를 다루지 않는 이유도 그 때문이다: 만약 여기서도 delta를
 * 곱하면 시간 계수가 이중으로 적용되어 프레임률에 따라 속도가 달라지게 된다.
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

  // 대각선 이동 시 속도가 √2배로 빨라지지 않도록 방향 벡터를 정규화한다.
  private normalize(x: number, y: number): [number, number] {
    if (x === 0 || y === 0) return [x, y];
    const length = Math.sqrt(x * x + y * y);
    return [x / length, y / length];
  }
}
