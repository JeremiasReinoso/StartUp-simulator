import { createInitialGameState, SPEED_LEVELS } from '../engine/simulation/initialState.js';
import { createPrng } from '../engine/simulation/prng.js';
import { getCalendarDate } from '../engine/simulation/calendar.js';
import { CITY_BUILDINGS } from '../data/cityMapData.js';
import { OFFICE_ITEMS } from '../data/officeData.js';
import { GAME_EVENTS, gameEventBus } from './eventBus.js';

const VALID_SPEEDS = new Set(Object.values(SPEED_LEVELS));

/**
 * Authoritative GameService gateway.
 * Neither React nor Phaser mutates simulation state directly;
 * all actions flow through validated methods here.
 */
export function createGameService(bus = gameEventBus, initialOptions = {}) {
  let state = createInitialGameState(initialOptions);
  let prng = createPrng(state.meta.seed, state.meta.rngState);
  let lastNonZeroSpeed = SPEED_LEVELS.NORMAL;
  let notificationSeq = 2;

  function buildSnapshot() {
    return {
      ...state,
      calendar: getCalendarDate(state.simulation.dayIndex),
      unreadNotificationsCount: state.notifications.filter((n) => !n.read).length,
    };
  }

  let cachedSnapshot = buildSnapshot();

  function commit(extraEvent = null, extraPayload = null) {
    state = {
      ...state,
      meta: {
        ...state.meta,
        rngState: prng.getState(),
      },
    };
    cachedSnapshot = buildSnapshot();
    bus.emit(GAME_EVENTS.STATE_CHANGED, cachedSnapshot);
    if (extraEvent) {
      bus.emit(extraEvent, extraPayload);
    }
    return cachedSnapshot;
  }

  function pushNotification({ title, message, severity = 'info' }) {
    const entry = {
      id: `notif_${notificationSeq++}`,
      dayIndex: state.simulation.dayIndex,
      severity,
      title,
      message,
      read: false,
    };
    state = {
      ...state,
      notifications: [entry, ...state.notifications].slice(0, 30),
    };
  }

  return {
    getState() {
      return cachedSnapshot;
    },

    subscribe(listener) {
      return bus.on(GAME_EVENTS.STATE_CHANGED, listener);
    },

    getPrng() {
      return prng;
    },

    /**
     * Initializes or restarts a company with a custom name and deterministic seed.
     */
    createNewCompany({ companyName, seed }) {
      const cleanName = String(companyName ?? '').trim();
      if (cleanName.length < 2 || cleanName.length > 36) {
        return { ok: false, error: 'El nombre de la empresa debe tener entre 2 y 36 caracteres.' };
      }
      const cleanSeed = String(seed ?? '').trim() || 'STARTUP-2026';
      state = createInitialGameState({
        companyName: cleanName,
        seed: cleanSeed,
        isCompanyConfigured: true,
      });
      prng = createPrng(state.meta.seed, state.meta.rngState);
      lastNonZeroSpeed = SPEED_LEVELS.NORMAL;
      pushNotification({
        title: `${cleanName} fundada`,
        message: `Capital inicial asignado: $25.000,00. Semilla determinista: ${cleanSeed}.`,
        severity: 'success',
      });
      const snapshot = commit(GAME_EVENTS.SCENE_CHANGED, { scene: state.ui.activeScene });
      bus.emit(GAME_EVENTS.SPEED_CHANGED, {
        speed: state.simulation.speed,
        isPaused: state.simulation.isPaused,
      });
      return { ok: true, state: snapshot };
    },

    /**
     * Changes simulation playback speed (0=Paused, 1=Normal, 2=Fast, 4=Very Fast).
     */
    setSpeed(speed) {
      if (!VALID_SPEEDS.has(speed)) {
        return { ok: false, error: `Velocidad inválida: ${speed}` };
      }
      const isPaused = speed === SPEED_LEVELS.PAUSED;
      if (!isPaused) {
        lastNonZeroSpeed = speed;
      }
      state = {
        ...state,
        simulation: {
          ...state.simulation,
          speed,
          isPaused,
        },
      };
      const snapshot = commit(GAME_EVENTS.SPEED_CHANGED, { speed, isPaused });
      return { ok: true, state: snapshot };
    },

    togglePause() {
      const nextSpeed = state.simulation.isPaused ? lastNonZeroSpeed : SPEED_LEVELS.PAUSED;
      return this.setSpeed(nextSpeed);
    },

    /**
     * Navigates between sidebar sections; automatically switches Phaser scene
     * when moving between Ciudad and Oficina.
     */
    setActiveSection(sectionId) {
      if (sectionId === 'rnd') {
        return { ok: false, error: 'Investigación y desarrollo está bloqueado para futuras versiones.' };
      }
      let nextScene = state.ui.activeScene;
      let nextSelected = state.ui.selectedEntity;

      if (sectionId === 'city') {
        nextScene = 'city';
        if (nextSelected?.kind === 'office_item') nextSelected = null;
      } else if (sectionId === 'office') {
        nextScene = 'office';
        if (nextSelected?.kind === 'building') nextSelected = null;
      }

      const sceneChanged = nextScene !== state.ui.activeScene;
      state = {
        ...state,
        ui: {
          ...state.ui,
          activeSection: sectionId,
          activeScene: nextScene,
          selectedEntity: nextSelected,
        },
      };

      const snapshot = commit(
        sceneChanged ? GAME_EVENTS.SCENE_CHANGED : null,
        sceneChanged ? { scene: nextScene } : null
      );
      return { ok: true, state: snapshot };
    },

    enterStarterOffice() {
      return this.setActiveSection('office');
    },

    returnToCity() {
      return this.setActiveSection('city');
    },

    /**
     * Selects a building in the City scene by ID.
     */
    selectBuilding(buildingId) {
      if (!buildingId) {
        return this.clearSelection();
      }
      const building = CITY_BUILDINGS.find((b) => b.id === buildingId);
      if (!building) {
        return { ok: false, error: `Edificio no encontrado: ${buildingId}` };
      }
      const displayName = building.id === 'startup_office'
        ? `${state.company.name} — Oficina Inicial`
        : building.name;

      const selectedEntity = {
        kind: 'building',
        id: building.id,
        data: {
          ...building,
          name: displayName,
        },
      };

      state = {
        ...state,
        ui: {
          ...state.ui,
          selectedEntity,
        },
      };
      const snapshot = commit(GAME_EVENTS.ENTITY_SELECTED, selectedEntity);
      return { ok: true, state: snapshot };
    },

    /**
     * Selects an interactive furniture item or character inside the Office scene.
     */
    selectOfficeItem(itemId) {
      if (!itemId) {
        return this.clearSelection();
      }
      const item = OFFICE_ITEMS.find((i) => i.id === itemId);
      if (!item) {
        return { ok: false, error: `Elemento de oficina no encontrado: ${itemId}` };
      }
      const selectedEntity = {
        kind: 'office_item',
        id: item.id,
        data: item,
      };
      state = {
        ...state,
        ui: {
          ...state.ui,
          selectedEntity,
        },
      };
      const snapshot = commit(GAME_EVENTS.ENTITY_SELECTED, selectedEntity);
      return { ok: true, state: snapshot };
    },

    clearSelection() {
      state = {
        ...state,
        ui: {
          ...state.ui,
          selectedEntity: null,
        },
      };
      const snapshot = commit(GAME_EVENTS.ENTITY_SELECTED, null);
      return { ok: true, state: snapshot };
    },

    /**
     * Requests the Phaser camera to focus smoothly on a city building or grid tile.
     */
    focusBuilding(buildingId) {
      const building = CITY_BUILDINGS.find((b) => b.id === buildingId);
      if (!building) return { ok: false, error: 'Edificio no encontrado' };
      if (state.ui.activeSection !== 'city' || state.ui.activeScene !== 'city') {
        this.setActiveSection('city');
      }
      this.selectBuilding(buildingId);
      bus.emit(GAME_EVENTS.CAMERA_FOCUS, { col: building.col, row: building.row, buildingId });
      return { ok: true };
    },

    adjustCameraZoom(delta) {
      bus.emit(GAME_EVENTS.CAMERA_ZOOM_DELTA, { delta });
      return { ok: true };
    },

    resetCamera() {
      bus.emit(GAME_EVENTS.CAMERA_RESET, {});
      return { ok: true };
    },

    reportCameraZoom(zoom) {
      if (typeof zoom !== 'number' || !Number.isFinite(zoom)) return;
      const rounded = Math.round(zoom * 100) / 100;
      if (rounded === state.ui.cameraZoom) return;
      state = {
        ...state,
        ui: {
          ...state.ui,
          cameraZoom: rounded,
        },
      };
      commit();
    },

    markAllNotificationsRead() {
      state = {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
      return { ok: true, state: commit() };
    },

    dismissNotification(notificationId) {
      state = {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== notificationId),
      };
      return { ok: true, state: commit() };
    },
  };
}

export const gameService = createGameService();
