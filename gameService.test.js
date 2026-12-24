import test from 'node:test';
import assert from 'node:assert/strict';
import { createEventBus, GAME_EVENTS } from '../src/services/eventBus.js';
import { createGameService } from '../src/services/gameService.js';
import { SPEED_LEVELS } from '../src/engine/simulation/initialState.js';

test('GameService validates company creation and updates state + seed cleanly', () => {
  const bus = createEventBus();
  const service = createGameService(bus);

  const invalid = service.createNewCompany({ companyName: 'A', seed: 'S1' });
  assert.equal(invalid.ok, false);

  const valid = service.createNewCompany({ companyName: 'Andes Soft', seed: 'ANDES-42' });
  assert.equal(valid.ok, true);
  assert.equal(service.getState().company.name, 'Andes Soft');
  assert.equal(service.getState().meta.seed, 'ANDES-42');
  assert.equal(service.getState().economy.cashCents, 2500000);
});

test('GameService manages speed levels and pause toggle cleanly', () => {
  const bus = createEventBus();
  const service = createGameService(bus);
  const speedEvents = [];
  bus.on(GAME_EVENTS.SPEED_CHANGED, (payload) => speedEvents.push(payload));

  assert.equal(service.setSpeed(SPEED_LEVELS.FAST).ok, true);
  assert.equal(service.getState().simulation.speed, 2);
  assert.equal(service.getState().simulation.isPaused, false);

  service.togglePause();
  assert.equal(service.getState().simulation.isPaused, true);
  assert.equal(service.getState().simulation.speed, 0);

  // Resuming restores previous non-zero speed (2x)
  service.togglePause();
  assert.equal(service.getState().simulation.isPaused, false);
  assert.equal(service.getState().simulation.speed, 2);

  assert.equal(service.setSpeed(99).ok, false);
  assert.equal(speedEvents.length, 3);
});

test('GameService blocks locked R&D section and switches scenes between City and Office', () => {
  const bus = createEventBus();
  const service = createGameService(bus);

  const rndResult = service.setActiveSection('rnd');
  assert.equal(rndResult.ok, false);
  assert.equal(service.getState().ui.activeSection, 'city');

  service.selectBuilding('startup_office');
  assert.equal(service.getState().ui.selectedEntity?.id, 'startup_office');

  service.enterStarterOffice();
  assert.equal(service.getState().ui.activeScene, 'office');
  assert.equal(service.getState().ui.activeSection, 'office');
  assert.equal(service.getState().ui.selectedEntity, null);

  service.selectOfficeItem('eq_pc_basic_1');
  assert.equal(service.getState().ui.selectedEntity?.kind, 'office_item');
  assert.equal(service.getState().ui.selectedEntity?.id, 'eq_pc_basic_1');

  service.returnToCity();
  assert.equal(service.getState().ui.activeScene, 'city');
  assert.equal(service.getState().ui.selectedEntity, null);
});
