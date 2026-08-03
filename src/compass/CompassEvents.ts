import { EventBus } from '../system/EventBus';
import { CompassMarkerConfig } from './CompassMarker';

export interface CompassPlayerPosition {
  x: number;
  y: number;
}

/**
 * 게임플레이 씬 <-> 나침반 시스템 통신에 쓰이는 이벤트 이름 상수.
 * 전송 수단은 기존 공용 EventBus(system/EventBus.ts) — PauseMenuEvents와
 * 일관되게 별도의 이미터를 새로 만들지 않는다.
 */
export enum CompassEvent {
  HeadingChanged = 'compass-heading-changed',
  PlayerPositionChanged = 'compass-player-position-changed',
  MarkerUpsert = 'compass-marker-upsert',
  MarkerRemove = 'compass-marker-remove',
}

export type CompassMarkerUpsertPayload = CompassMarkerConfig;
export type CompassMarkerRemovePayload = string;

/**
 * 모든 게임플레이 씬이 매 프레임 한 번씩 호출해 나침반을 동기화하는 함수.
 * 이렇게 한곳에 모아둬야 두 개의 emit 호출이 여러 곳에 중복되지 않는다.
 */
export function emitPlayerCompassState(x: number, y: number, facingAngleDeg: number): void {
  EventBus.emit(CompassEvent.HeadingChanged, facingAngleDeg);
  EventBus.emit(CompassEvent.PlayerPositionChanged, { x, y });
}
