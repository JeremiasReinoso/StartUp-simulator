import { toCents } from './currency.js';
import { hashSeed } from './prng.js';

export const SAVE_SCHEMA_VERSION = 1;

export const SPEED_LEVELS = Object.freeze({
  PAUSED: 0,
  NORMAL: 1,
  FAST: 2,
  VERY_FAST: 4,
});

/**
 * Builds the canonical initial state of a new Startup Simulator game.
 * Monetary fields are strictly integer cents.
 */
export function createInitialGameState({
  companyName = 'Vértice Labs',
  seed = 'STARTUP-2026',
  isCompanyConfigured = false,
} = {}) {
  const normalizedSeed = String(seed || 'STARTUP-2026').trim() || 'STARTUP-2026';
  const normalizedName = String(companyName || 'Vértice Labs').trim() || 'Vértice Labs';
  const startingCapitalCents = toCents(25000); // $25.000,00 ficticios iniciales

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    meta: {
      seed: normalizedSeed,
      rngState: hashSeed(normalizedSeed),
      isCompanyConfigured,
    },
    company: {
      name: normalizedName,
      reputation: 15,
      foundedDayIndex: 0,
    },
    simulation: {
      dayIndex: 0,
      speed: SPEED_LEVELS.NORMAL,
      isPaused: false,
      economicClockActive: false, // Activado en Etapa 2 junto al motor económico diario
    },
    economy: {
      cashCents: startingCapitalCents,
      initialCapitalCents: startingCapitalCents,
      totalIncomeCents: 0,
      totalExpensesCents: 0,
      accountsReceivableCents: 0,
      accountsPayableCents: 0,
      accruedPayrollCents: 0,
      debtCents: 0,
      taxRate: 0.18,
      monthlyRentCents: toCents(1200),
      transactions: [],
    },
    office: {
      id: 'startup_office',
      name: 'Oficina Inicial — Loft Tecnológico',
      level: 1,
      maxEmployees: 3,
      monthlyRentCents: toCents(1200),
      monthlyMaintenanceCents: toCents(180),
      ownedEquipmentIds: ['eq_desk_founder', 'eq_pc_basic_1', 'eq_chair_1', 'eq_whiteboard_1'],
      productivityBonusPct: 10,
      motivationBonusPct: 5,
    },
    employees: [],
    products: [],
    contracts: [],
    competitors: [
      {
        id: 'rival_novacore',
        name: 'NovaCore Labs',
        strategy: 'innovator',
        strategyLabel: 'Innovador',
        buildingId: 'bldg_rival_innovator',
        reputation: 48,
        marketSharePct: 32,
      },
      {
        id: 'rival_apex',
        name: 'Apex Dynamics',
        strategy: 'aggressive',
        strategyLabel: 'Agresivo',
        buildingId: 'bldg_rival_aggressive',
        reputation: 44,
        marketSharePct: 38,
      },
      {
        id: 'rival_bytevalue',
        name: 'ByteValue Corp',
        strategy: 'budget',
        strategyLabel: 'Económico',
        buildingId: 'bldg_rival_budget',
        reputation: 36,
        marketSharePct: 30,
      },
    ],
    events: {
      active: [],
      history: [],
    },
    ui: {
      activeSection: 'city',
      activeScene: 'city',
      selectedEntity: null,
      cameraZoom: 1.35,
    },
    notifications: [
      {
        id: 'notif_welcome_1',
        dayIndex: 0,
        severity: 'info',
        title: 'Oficina inicial lista',
        message: 'Explorá la ciudad isométrica, seleccioná edificios para inspeccionarlos o entrá en tu oficina inicial.',
        read: false,
      },
    ],
  };
}
