import Phaser from 'phaser';
import { Player, PlayerConfig } from '../entities/Player';

export interface PlayerManagerConfig {
  movement: PlayerConfig['movement'];
}

/**
 * 씬이 Player를 직접 생성하지 않고 대신 대화하는 파사드.
 * 씬은 텍스처 설정, 물리 바디 연결, 입력/이동 시스템이 어떻게 조립되는지
 * 전혀 몰라도 된다 — "플레이어 로직을 씬에서 분리한다"는 요구를 만족시키면서
 * 클래스마다 단일 책임을 유지한다: 씬은 레벨을 총괄하고, PlayerManager는
 * 플레이어(들)를 총괄한다.
 *
 * 내부적으로 id를 키로 플레이어를 관리하므로, 나중에 멀티플레이어를 지원하는
 * 씬이 생기더라도 접속한 플레이어마다 spawn()만 호출하면 되고 이 클래스의
 * 외부 계약은 바뀌지 않는다.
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

  // 현재는 모든 씬이 로컬 플레이어 한 명만 두므로, 고정 id로 spawn()을 감싼 편의 메서드.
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

  // 씬 종료 시 호출해 모든 플레이어 인스턴스를 정리(destroy)하고 목록을 비운다.
  destroy(): void {
    this.players.forEach((player) => player.destroy());
    this.players.clear();
  }
}
