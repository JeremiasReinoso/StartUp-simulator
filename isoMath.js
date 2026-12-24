/**
 * Pure 2:1 isometric projection and grid picking utilities.
 * Independent of Phaser so it can be unit-tested in Node directly.
 */

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
export const HALF_TILE_W = TILE_WIDTH / 2;
export const HALF_TILE_H = TILE_HEIGHT / 2;

/**
 * Converts isometric grid coordinates (col, row) to world pixel coordinates (x, y),
 * returning the center of the tile's top diamond face.
 */
export function gridToWorld(col, row, originX = 0, originY = 0) {
  const x = originX + (col - row) * HALF_TILE_W;
  const y = originY + (col + row) * HALF_TILE_H;
  return { x, y };
}

/**
 * Converts world pixel coordinates (x, y) back to fractional and integer grid coordinates.
 */
export function worldToGrid(worldX, worldY, originX = 0, originY = 0) {
  const relX = worldX - originX;
  const relY = worldY - originY;
  const colFloat = (relX / HALF_TILE_W + relY / HALF_TILE_H) / 2;
  const rowFloat = (relY / HALF_TILE_H - relX / HALF_TILE_W) / 2;
  return {
    col: Math.floor(colFloat + 0.5),
    row: Math.floor(rowFloat + 0.5),
    colFloat,
    rowFloat,
  };
}

/**
 * Returns deterministic painter's-algorithm depth value for isometric sorting.
 */
export function getIsoDepth(col, row, layerOffset = 0) {
  return (col + row) * 100 + col * 0.01 + layerOffset;
}

export function isInGridBounds(col, row, cols, rows) {
  return col >= 0 && col < cols && row >= 0 && row < rows;
}
