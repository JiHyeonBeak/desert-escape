import Phaser from 'phaser';

export interface PlayerInputState {
  readonly moveX: -1 | 0 | 1;
  readonly moveY: -1 | 0 | 1;
  readonly sprint: boolean;
}

/**
 * MovementSystem이 받아들일 수 있는 모든 것에 대한 인터페이스. 현재는 실제
 * 키보드를 읽는 InputManager가 유일한 구현체지만, 앞으로 원격 입력이나 AI
 * 입력을 위한 RemoteInputProvider / AIInputProvider가 MovementSystem이나
 * Player를 전혀 바꾸지 않고도 같은 계약을 만족시킬 수 있다.
 */
export interface InputProvider {
  getState(): PlayerInputState;
}

/**
 * 날것의 키보드 상태를 읽어서 물리 엔진과 무관한, 의미 단위의 PlayerInputState로
 * 노출한다. 속도나 스피드, Arcade Physics에 대해서는 의도적으로 아무것도 모른다
 * — 그 변환은 MovementSystem의 몫이다.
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

  // 같은 축의 양방향 키가 동시에 눌리면(둘 다 true/false) 0으로 상쇄시킨다.
  private axis(negative: boolean, positive: boolean): -1 | 0 | 1 {
    if (negative === positive) return 0;
    return negative ? -1 : 1;
  }
}
