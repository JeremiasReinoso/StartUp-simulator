import { getIsoDepth, gridToWorld } from '../iso/isoMath.js';

/**
 * Decorative isometric pixel-art pedestrian patrolling urban sidewalks.
 * Strictly respects pause and simulation speed multiplier.
 */
export class AmbientPedestrian {
  constructor(scene, route, originX, originY) {
    this.scene = scene;
    this.waypoints = route.waypoints;
    this.speed = route.speed;
    this.originX = originX;
    this.originY = originY;

    this.segmentIndex = 0;
    this.direction = 1;
    this.col = this.waypoints[0].col;
    this.row = this.waypoints[0].row;
    this.walkPhase = 0;

    this.sprite = scene.add.image(0, 0, route.spriteKey);
    this.sprite.setOrigin(0.5, 0.86);
    this.syncPosition();
  }

  syncPosition() {
    const { x, y } = gridToWorld(this.col, this.row, this.originX, this.originY);
    const bob = Math.abs(Math.sin(this.walkPhase)) * 1.4;
    this.sprite.setPosition(Math.round(x), Math.round(y - bob));
    this.sprite.setDepth(getIsoDepth(this.col, this.row, 22));
  }

  update(deltaSeconds, speedMultiplier) {
    if (speedMultiplier <= 0 || this.waypoints.length < 2) return;

    const targetIdx = this.segmentIndex + this.direction;
    const target = this.waypoints[targetIdx];
    const dCol = target.col - this.col;
    const dRow = target.row - this.row;
    const dist = Math.hypot(dCol, dRow);
    const step = this.speed * deltaSeconds * speedMultiplier;

    this.walkPhase += deltaSeconds * speedMultiplier * 9;

    if (dist <= step) {
      this.col = target.col;
      this.row = target.row;
      if (targetIdx === this.waypoints.length - 1) {
        this.direction = -1;
        this.segmentIndex = targetIdx;
      } else if (targetIdx === 0) {
        this.direction = 1;
        this.segmentIndex = 0;
      } else {
        this.segmentIndex = targetIdx;
      }
    } else {
      this.col += (dCol / dist) * step;
      this.row += (dRow / dist) * step;
      // Flip horizontally depending on screen X travel direction
      const screenDx = dCol - dRow;
      if (Math.abs(screenDx) > 0.01) {
        this.sprite.setFlipX(screenDx < 0);
      }
    }

    this.syncPosition();
  }

  destroy() {
    this.sprite.destroy();
  }
}
