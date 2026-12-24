import Phaser from 'phaser';
import { gameService } from '../../services/gameService.js';

/**
 * Reusable camera pan/zoom controller for isometric Phaser scenes.
 * Supports pointer drag, mouse wheel zoom, keyboard WASD/Arrows, and programmatic focus.
 */
export class CameraController {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.camera = scene.cameras.main;
    this.minZoom = options.minZoom ?? 0.75;
    this.maxZoom = options.maxZoom ?? 2.6;
    this.defaultZoom = options.defaultZoom ?? 1.35;
    this.defaultCenter = options.defaultCenter ?? { x: 0, y: 240 };
    this.bounds = options.bounds ?? { x: -900, y: -300, width: 1800, height: 1200 };

    this.isDragging = false;
    this.didDrag = false;
    this.dragStartScreen = { x: 0, y: 0 };
    this.cameraStartScroll = { x: 0, y: 0 };
    this.dragThresholdPx = 6;

    this.camera.setBounds(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    this.reset(false);
    this.bindInputs();
  }

  bindInputs() {
    const input = this.scene.input;

    this.onPointerDown = (pointer) => {
      if (pointer.leftButtonDown() || pointer.middleButtonDown()) {
        this.isDragging = true;
        this.didDrag = false;
        this.dragStartScreen = { x: pointer.x, y: pointer.y };
        this.cameraStartScroll = { x: this.camera.scrollX, y: this.camera.scrollY };
      }
    };

    this.onPointerMove = (pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartScreen.x;
      const dy = pointer.y - this.dragStartScreen.y;
      if (!this.didDrag && Math.hypot(dx, dy) >= this.dragThresholdPx) {
        this.didDrag = true;
      }
      if (this.didDrag) {
        this.camera.scrollX = this.cameraStartScroll.x - dx / this.camera.zoom;
        this.camera.scrollY = this.cameraStartScroll.y - dy / this.camera.zoom;
      }
    };

    this.onPointerUp = () => {
      this.isDragging = false;
    };

    this.onWheel = (pointer, _gameObjects, _deltaX, deltaY) => {
      const step = deltaY > 0 ? -0.15 : 0.15;
      this.adjustZoom(step);
    };

    input.on('pointerdown', this.onPointerDown);
    input.on('pointermove', this.onPointerMove);
    input.on('pointerup', this.onPointerUp);
    input.on('wheel', this.onWheel);

    if (input.keyboard) {
      this.cursors = input.keyboard.createCursorKeys();
      this.keys = input.keyboard.addKeys({
        w: Phaser.Input.Keyboard.KeyCodes.W,
        a: Phaser.Input.Keyboard.KeyCodes.A,
        s: Phaser.Input.Keyboard.KeyCodes.S,
        d: Phaser.Input.Keyboard.KeyCodes.D,
      });
    }
  }

  wasDragGesture() {
    return this.didDrag;
  }

  setZoom(targetZoom) {
    const clamped = Phaser.Math.Clamp(targetZoom, this.minZoom, this.maxZoom);
    this.camera.setZoom(clamped);
    gameService.reportCameraZoom(clamped);
  }

  adjustZoom(delta) {
    this.setZoom(this.camera.zoom + delta);
  }

  focusPoint(worldX, worldY, animate = true) {
    if (animate) {
      this.camera.pan(worldX, worldY, 320, 'Sine.easeOut', true);
    } else {
      this.camera.centerOn(worldX, worldY);
    }
  }

  reset(animate = true) {
    this.setZoom(this.defaultZoom);
    this.focusPoint(this.defaultCenter.x, this.defaultCenter.y, animate);
  }

  update(deltaMs) {
    if (!this.cursors || !this.keys) return;
    // Ignore keyboard panning when user is typing inside an HTML input
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

    const panSpeed = (340 / this.camera.zoom) * (deltaMs / 1000);
    if (this.cursors.left.isDown || this.keys.a.isDown) {
      this.camera.scrollX -= panSpeed;
    }
    if (this.cursors.right.isDown || this.keys.d.isDown) {
      this.camera.scrollX += panSpeed;
    }
    if (this.cursors.up.isDown || this.keys.w.isDown) {
      this.camera.scrollY -= panSpeed;
    }
    if (this.cursors.down.isDown || this.keys.s.isDown) {
      this.camera.scrollY += panSpeed;
    }
  }

  destroy() {
    const input = this.scene.input;
    if (input) {
      input.off('pointerdown', this.onPointerDown);
      input.off('pointermove', this.onPointerMove);
      input.off('pointerup', this.onPointerUp);
      input.off('wheel', this.onWheel);
    }
  }
}
