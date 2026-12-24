import { useSyncExternalStore } from 'react';
import { gameService } from '../services/gameService.js';

/**
 * React hook subscribing cleanly to immutable snapshots from GameService.
 * Keeps React completely decoupled from simulation logic.
 */
export function useGameStore() {
  return useSyncExternalStore(
    (onStoreChange) => gameService.subscribe(onStoreChange),
    () => gameService.getState(),
    () => gameService.getState()
  );
}
