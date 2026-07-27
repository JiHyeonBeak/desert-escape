import Phaser from 'phaser';

export type WeatherType = 'clear' | 'sandstorm' | 'wind';

export class WeatherManager {
  private scene: Phaser.Scene;
  private emitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private current: WeatherType = 'clear';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  set(type: WeatherType): void {
    this.current = type;
    this.clear();

    if (type === 'sandstorm') {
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
  }

  getCurrent(): WeatherType {
    return this.current;
  }

  clear(): void {
    this.emitter?.destroy();
    this.emitter = undefined;
  }

  destroy(): void {
    this.clear();
  }
}
