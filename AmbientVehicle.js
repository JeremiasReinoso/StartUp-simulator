import { getIsoDepth, gridToWorld } from '../iso/isoMath.js';
import { CITY_COLS, CITY_ROWS } from '../../data/cityMapData.js';

/**
 * Decorative isometric pixel-art vehicle moving smoothly along the city road network.
 * Strictly respects pause and simulation speed multiplier.
 */
export class AmbientVehicle {
  constructor(scene, route, originX, originY) {
    this.scene = scene;
    this.route = route;
    this.originX = originX;
    this.originY = originY;
    this.pos = route.startPos;

    const textureKey = `${route.spriteBase}_${route.dirKey}`;
    this.sprite = scene.add.image(0, 0, textureKey);
    this.sprite.setOrigin(0.5, 0.72);
    this.syncPosition();
  }

  syncPosition() {
    const col = this.route.axis === 'ew'
      ? this.pos
      : this.route.fixed + this.route.laneOffset;
    const row = this.route.axis === 'ns'
      ? this.pos
      : this.route.fixed + this.route.laneOffset;

    const { x, y } = gridToWorld(col, row, this.originX, this.originY);
    this.sprite.setPosition(Math.round(x), Math.round(y));
    this.sprite.setDepth(getIsoDepth(col, row, 18));
  }

  update(deltaSeconds, speedMultiplier) {
    if (speedMultiplier <= 0) return;

    this.pos += this.route.dir * this.route.speed * deltaSeconds * speedMultiplier;
    const limit = this.route.axis === 'ew' ? CITY_COLS : CITY_ROWS;

    if (this.route.dir > 0 && this.pos > limit - 0.3) {
      this.pos = -0.2;
    } else if (this.route.dir < 0 && this.pos < -0.2) {
      this.pos = limit - 0.3;
    }

    this.syncPosition();
  }

  destroy() {
    this.sprite.destroy();
  }
}
