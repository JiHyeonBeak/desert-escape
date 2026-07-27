import Phaser from 'phaser';
import { Player, PlayerConfig } from '../entities/Player';

export interface PlayerManagerConfig {
  movement: PlayerConfig['movement'];
}

/**
 * Facade GameScene talks to instead of constructing Player directly.
 * GameScene stays ignorant of texture setup, physics wiring, and how
 * input/movement get assembled — satisfies "separate player logic from
 * GameScene" and keeps a single responsibility per class: GameScene
 * orchestrates the level, PlayerManager orchestrates players.
 *
 * Keyed internally by player id so a future multiplayer GameScene can call
 * spawn() per connected player without its own contract changing.
 */
export class PlayerManager {
  private static readonly LOCAL_PLAYER_ID = 'local';

  private readonly scene: Phaser.Scene;
  private readonly config: PlayerManagerConfig;
  private readonly players: Map<string, Player> = new Map();

  constructor(scene: Phaser.Scene, config: PlayerManagerConfig) {
    this.scene = scene;
    this.config = config;
  }

  spawn(id: string, x: number, y: number, overrides?: Partial<PlayerConfig>): Player {
    const player = new Player(this.scene, x, y, {
      movement: this.config.movement,
      ...overrides,
    });
    this.players.set(id, player);
    return player;
  }

  spawnLocalPlayer(x: number, y: number, overrides?: Partial<PlayerConfig>): Player {
    return this.spawn(PlayerManager.LOCAL_PLAYER_ID, x, y, overrides);
  }

  get(id: string): Player | undefined {
    return this.players.get(id);
  }

  getLocalPlayer(): Player | undefined {
    return this.players.get(PlayerManager.LOCAL_PLAYER_ID);
  }

  update(): void {
    this.players.forEach((player) => player.update());
  }

  destroy(): void {
    this.players.forEach((player) => player.destroy());
    this.players.clear();
  }
}
