import { EventBus } from '../system/EventBus';
import { CompassMarkerConfig } from './CompassMarker';

export interface CompassPlayerPosition {
  x: number;
  y: number;
}

/**
 * Event name constants for GameScene <-> Compass communication. Transport
 * is the existing shared EventBus (system/EventBus.ts) — consistent with
 * PauseMenuEvents, not a second emitter.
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
 * Single call any gameplay scene makes every frame to keep the compass in
 * sync — used by both GameScene and the legacy object/Player.ts scenes, so
 * the two emit calls only exist in one place.
 */
export function emitPlayerCompassState(x: number, y: number, facingAngleDeg: number): void {
  EventBus.emit(CompassEvent.HeadingChanged, facingAngleDeg);
  EventBus.emit(CompassEvent.PlayerPositionChanged, { x, y });
}
