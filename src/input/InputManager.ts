import Phaser from 'phaser';

export interface PlayerInputState {
  readonly moveX: -1 | 0 | 1;
  readonly moveY: -1 | 0 | 1;
  readonly sprint: boolean;
}

/**
 * Anything MovementSystem can consume. InputManager (real keyboard) is the
 * only implementation today; a future RemoteInputProvider or AIInputProvider
 * satisfies the same contract for networked/NPC-controlled players without
 * MovementSystem or Player changing at all.
 */
export interface InputProvider {
  getState(): PlayerInputState;
}

/**
 * Reads raw keyboard state and exposes it as a semantic, physics-agnostic
 * PlayerInputState. Deliberately knows nothing about velocity, speed, or
 * Arcade Physics — that translation belongs to MovementSystem.
 */
export class InputManager implements InputProvider {
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly sprintKey: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) {
      throw new Error('InputManager requires the keyboard input plugin to be enabled.');
    }

    this.cursors = keyboard.createCursorKeys();
    this.sprintKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
  }

  getState(): PlayerInputState {
    return {
      moveX: this.axis(this.cursors.left.isDown, this.cursors.right.isDown),
      moveY: this.axis(this.cursors.up.isDown, this.cursors.down.isDown),
      sprint: this.sprintKey.isDown,
    };
  }

  private axis(negative: boolean, positive: boolean): -1 | 0 | 1 {
    if (negative === positive) return 0;
    return negative ? -1 : 1;
  }
}
