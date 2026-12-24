import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gridToWorld,
  worldToGrid,
  getIsoDepth,
  isInGridBounds,
  HALF_TILE_W,
  HALF_TILE_H,
} from '../src/game/iso/isoMath.js';

test('gridToWorld and worldToGrid are exact inverses on integer tiles', () => {
  const originX = 120;
  const originY = 80;
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      const world = gridToWorld(col, row, originX, originY);
      const back = worldToGrid(world.x, world.y, originX, originY);
      assert.equal(back.col, col);
      assert.equal(back.row, row);
    }
  }
});

test('gridToWorld uses crisp 2:1 isometric projection steps', () => {
  const p0 = gridToWorld(0, 0);
  const pCol = gridToWorld(1, 0);
  const pRow = gridToWorld(0, 1);

  assert.equal(pCol.x - p0.x, HALF_TILE_W);
  assert.equal(pCol.y - p0.y, HALF_TILE_H);
  assert.equal(pRow.x - p0.x, -HALF_TILE_W);
  assert.equal(pRow.y - p0.y, HALF_TILE_H);
});

test('getIsoDepth orders tiles further south-east in front of north-west', () => {
  assert.ok(getIsoDepth(5, 5) > getIsoDepth(4, 5));
  assert.ok(getIsoDepth(5, 5) > getIsoDepth(5, 4));
  assert.ok(getIsoDepth(5, 5, 20) > getIsoDepth(5, 5, 0));
});

test('isInGridBounds validates map limits strictly', () => {
  assert.equal(isInGridBounds(0, 0, 15, 15), true);
  assert.equal(isInGridBounds(14, 14, 15, 15), true);
  assert.equal(isInGridBounds(-1, 5, 15, 15), false);
  assert.equal(isInGridBounds(15, 5, 15, 15), false);
});
