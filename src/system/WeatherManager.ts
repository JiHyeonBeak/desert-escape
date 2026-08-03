import Phaser from 'phaser';

export type WeatherType = 'clear' | 'sandstorm' | 'wind';

// 씬마다 각자 인스턴스를 만들어 쓰는 날씨 연출 매니저(싱글턴 아님).
// 씬이 바뀌면 파티클도 함께 정리되어야 하므로 씬 스코프로 두는 것이 자연스럽다.
export class WeatherManager {
  private scene: Phaser.Scene;
  private emitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private current: WeatherType = 'clear';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  set(type: WeatherType): void {
    this.current = type;
    // 이전 날씨의 파티클 이미터를 먼저 정리하고 새로 만든다.
    this.clear();

    if (type === 'sandstorm') {
      // 화면 전체 폭에서 랜덤하게 생성되어 오른쪽으로 흘러가는 모래 파티클.
      this.emitter = this.scene.add.particles(0, 0, 'sand-particle', {
        x: { min: 0, max: this.scene.scale.width },
        y: { min: 0, max: this.scene.scale.height },
        speedX: { min: 200, max: 400 },
        speedY: { min: -20, max: 20 },
        lifespan: 1500,
        scale: { start: 0.4, end: 1 },
        alpha: { start: 0.6, end: 0 },
        quantity: 4,
        frequency: 30,
      });
    }
    // 'clear' / 'wind'는 아직 별도 연출이 없어 파티클 없이 상태값만 바뀐다.
  }

  getCurrent(): WeatherType {
    return this.current;
  }

  clear(): void {
    this.emitter?.destroy();
    this.emitter = undefined;
  }

  // 씬 종료(shutdown) 시 호출해 파티클 이미터가 남아있지 않도록 정리한다.
  destroy(): void {
    this.clear();
  }
}
