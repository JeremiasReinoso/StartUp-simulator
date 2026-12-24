/**
 * Lightweight synchronous publish-subscribe event bus decoupling
 * GameService, React UI, and Phaser 3 scenes.
 */

export function createEventBus() {
  const listeners = new Map();

  function on(eventName, handler) {
    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }
    listeners.get(eventName).add(handler);
    return () => off(eventName, handler);
  }

  function off(eventName, handler) {
    const set = listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      listeners.delete(eventName);
    }
  }

  function emit(eventName, payload) {
    const set = listeners.get(eventName);
    if (!set) return;
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  function clear() {
    listeners.clear();
  }

  return { on, off, emit, clear };
}

export const gameEventBus = createEventBus();

export const GAME_EVENTS = Object.freeze({
  STATE_CHANGED: 'state:changed',
  SCENE_CHANGED: 'scene:changed',
  SPEED_CHANGED: 'speed:changed',
  ENTITY_SELECTED: 'entity:selected',
  CAMERA_FOCUS: 'camera:focus',
  CAMERA_ZOOM_DELTA: 'camera:zoomDelta',
  CAMERA_RESET: 'camera:reset',
  CAMERA_ZOOM_REPORTED: 'camera:zoomReported',
});
