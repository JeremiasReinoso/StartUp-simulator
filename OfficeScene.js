import Phaser from 'phaser';
import {
  buildOfficeTiles,
  OFFICE_COLS,
  OFFICE_ITEMS,
  OFFICE_ROWS,
} from '../../data/officeData.js';
import {
  getIsoDepth,
  gridToWorld,
  HALF_TILE_H,
  HALF_TILE_W,
  isInGridBounds,
  worldToGrid,
} from '../iso/isoMath.js';
import { CameraController } from '../systems/CameraController.js';
import { GAME_EVENTS, gameEventBus } from '../../services/eventBus.js';
import { gameService } from '../../services/gameService.js';

/**
 * Interactive starter isometric office interior scene.
 * Allows inspecting workstation equipment, founder avatar, and employee desk slots.
 */
export class OfficeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OfficeScene' });
    this.originX = 0;
    this.originY = 120;
    this.itemEntries = new Map();
    this.unsubscribers = [];
    this.hoveredItemId = null;
    this.selectedItemId = null;
    this.founderSprite = null;
    this.founderBaseY = 0;
    this.idlePhase = 0;
  }

  create() {
    this.itemEntries.clear();
    this.unsubscribers = [];
    this.hoveredItemId = null;
    this.selectedItemId = gameService.getState().ui.selectedEntity?.kind === 'office_item'
      ? gameService.getState().ui.selectedEntity.id
      : null;

    this.cameras.main.setBackgroundColor('#111621');

    this.drawOfficeWalls();
    this.drawFloorGrid();
    this.drawOfficeItems();
    this.createHighlights();

    const centerPoint = gridToWorld(3, 3, this.originX, this.originY);
    this.cameraController = new CameraController(this, {
      minZoom: 0.9,
      maxZoom: 3.0,
      defaultZoom: 1.5,
      defaultCenter: { x: centerPoint.x, y: centerPoint.y - 24 },
      bounds: { x: -420, y: -140, width: 840, height: 580 },
    });

    this.bindPointerPicking();
    this.bindEventBus();
    this.refreshSelectionVisual();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
  }

  drawOfficeWalls() {
    const g = this.add.graphics();
    g.setDepth(-100);
    const wallH = 68;

    // Back-left wall (row = 0, col = 0..OFFICE_COLS)
    const pTop = gridToWorld(-0.5, -0.5, this.originX, this.originY);
    const pRight = gridToWorld(OFFICE_COLS - 0.5, -0.5, this.originX, this.originY);
    const pLeft = gridToWorld(-0.5, OFFICE_ROWS - 0.5, this.originX, this.originY);

    // NW wall (left side facing SE)
    g.fillStyle(0x283344, 1);
    g.beginPath();
    g.moveTo(pLeft.x, pLeft.y);
    g.lineTo(pTop.x, pTop.y);
    g.lineTo(pTop.x, pTop.y - wallH);
    g.lineTo(pLeft.x, pLeft.y - wallH);
    g.closePath();
    g.fillPath();

    // Baseboard strip on NW wall
    g.fillStyle(0x3a485c, 1);
    g.beginPath();
    g.moveTo(pLeft.x, pLeft.y);
    g.lineTo(pTop.x, pTop.y);
    g.lineTo(pTop.x, pTop.y - 8);
    g.lineTo(pLeft.x, pLeft.y - 8);
    g.closePath();
    g.fillPath();

    // NE wall (right side facing SW)
    g.fillStyle(0x202a38, 1);
    g.beginPath();
    g.moveTo(pTop.x, pTop.y);
    g.lineTo(pRight.x, pRight.y);
    g.lineTo(pRight.x, pRight.y - wallH);
    g.lineTo(pTop.x, pTop.y - wallH);
    g.closePath();
    g.fillPath();

    // Baseboard strip on NE wall
    g.fillStyle(0x2f3b4d, 1);
    g.beginPath();
    g.moveTo(pTop.x, pTop.y);
    g.lineTo(pRight.x, pRight.y);
    g.lineTo(pRight.x, pRight.y - 8);
    g.lineTo(pTop.x, pTop.y - 8);
    g.closePath();
    g.fillPath();

    // Panoramic pixel-art loft windows on NW wall
    for (const slot of [1.5, 4.0]) {
      const wStart = gridToWorld(-0.5, slot, this.originX, this.originY);
      const wEnd = gridToWorld(-0.5, slot + 1.5, this.originX, this.originY);
      g.fillStyle(0x16293d, 1);
      g.lineStyle(2, 0x4b5c73, 1);
      g.beginPath();
      g.moveTo(wStart.x, wStart.y - 18);
      g.lineTo(wEnd.x, wEnd.y - 18);
      g.lineTo(wEnd.x, wEnd.y - 52);
      g.lineTo(wStart.x, wStart.y - 52);
      g.closePath();
      g.fillPath();
      g.strokePath();

      // Subtle skyline glow inside window
      g.fillStyle(0x2ec492, 0.22);
      g.beginPath();
      g.moveTo(wStart.x, wStart.y - 19);
      g.lineTo(wEnd.x, wEnd.y - 19);
      g.lineTo(wEnd.x, wEnd.y - 29);
      g.lineTo(wStart.x, wStart.y - 29);
      g.closePath();
      g.fillPath();
    }

    // Wall outline trim
    g.lineStyle(2, 0x131822, 1);
    g.lineBetween(pLeft.x, pLeft.y - wallH, pTop.x, pTop.y - wallH);
    g.lineBetween(pTop.x, pTop.y - wallH, pRight.x, pRight.y - wallH);
    g.lineBetween(pTop.x, pTop.y - wallH, pTop.x, pTop.y);

    // Company nameplate on NE wall
    const signPt = gridToWorld(2.8, -0.5, this.originX, this.originY);
    this.wallTitle = this.add.text(
      Math.round(signPt.x),
      Math.round(signPt.y - 46),
      gameService.getState().company.name.toUpperCase(),
      {
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '9px',
        color: '#2ec492',
        backgroundColor: '#121a26ee',
        padding: { x: 6, y: 2 },
      }
    );
    this.wallTitle.setOrigin(0.5, 0.5);
    this.wallTitle.setDepth(-50);
  }

  drawFloorGrid() {
    const tiles = buildOfficeTiles();
    for (let row = 0; row < OFFICE_ROWS; row++) {
      for (let col = 0; col < OFFICE_COLS; col++) {
        const cell = tiles[row][col];
        const { x, y } = gridToWorld(col, row, this.originX, this.originY);
        const tileSprite = this.add.image(x, y, cell.tileKey);
        tileSprite.setOrigin(0.5, 16 / 36);
        tileSprite.setDepth(getIsoDepth(col, row, 0));
      }
    }
  }

  drawOfficeItems() {
    for (const item of OFFICE_ITEMS) {
      const { x, y } = gridToWorld(item.col, item.row, this.originX, this.originY);
      const yOffset = item.isSlot ? 0 : 8;
      const sprite = this.add.image(Math.round(x), Math.round(y + yOffset), item.spriteKey);

      if (item.isSlot) {
        sprite.setOrigin(0.5, 16 / 36);
        sprite.setDepth(getIsoDepth(item.col, item.row, 6));
      } else {
        sprite.setOrigin(0.5, 0.82);
        sprite.setDepth(getIsoDepth(item.col, item.row, 24));
      }

      if (item.id === 'founder_avatar') {
        this.founderSprite = sprite;
        this.founderBaseY = Math.round(y + yOffset);
      }

      sprite.setInteractive({ useHandCursor: true, pixelPerfect: !item.isSlot });

      sprite.on('pointerover', () => {
        this.hoveredItemId = item.id;
        this.drawDiamond(this.hoverGraphics, item.col, item.row, 0x2ec492, 0x2ec492, 0.2);
        if (this.selectedItemId !== item.id) {
          sprite.setTint(0xe8fff8);
        }
      });

      sprite.on('pointerout', () => {
        if (this.hoveredItemId === item.id) {
          this.hoveredItemId = null;
          this.hoverGraphics.clear();
        }
        if (this.selectedItemId !== item.id) {
          sprite.clearTint();
        }
      });

      sprite.on('pointerup', (pointer) => {
        if (this.cameraController.wasDragGesture() || pointer.rightButtonReleased()) return;
        gameService.selectOfficeItem(item.id);
      });

      this.itemEntries.set(item.id, { item, sprite });
    }
  }

  createHighlights() {
    this.hoverGraphics = this.add.graphics();
    this.hoverGraphics.setDepth(4000);

    this.selectionGraphics = this.add.graphics();
    this.selectionGraphics.setDepth(4001);
  }

  drawDiamond(graphics, col, row, strokeColor, fillColor, fillAlpha) {
    const { x, y } = gridToWorld(col, row, this.originX, this.originY);
    graphics.clear();
    graphics.fillStyle(fillColor, fillAlpha);
    graphics.lineStyle(2, strokeColor, 0.95);
    graphics.beginPath();
    graphics.moveTo(x, y - HALF_TILE_H);
    graphics.lineTo(x + HALF_TILE_W, y);
    graphics.lineTo(x, y + HALF_TILE_H);
    graphics.lineTo(x - HALF_TILE_W, y);
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();
  }

  refreshSelectionVisual() {
    this.selectionGraphics.clear();
    for (const [id, entry] of this.itemEntries.entries()) {
      if (id === this.selectedItemId) {
        this.drawDiamond(this.selectionGraphics, entry.item.col, entry.item.row, 0xe5a93c, 0xe5a93c, 0.24);
        entry.sprite.setTint(0xffffff);
      } else if (id !== this.hoveredItemId) {
        entry.sprite.clearTint();
      }
    }
  }

  bindPointerPicking() {
    this.onGroundPointerUp = (pointer, currentlyOver) => {
      if (this.cameraController.wasDragGesture() || pointer.rightButtonReleased()) return;
      if (currentlyOver && currentlyOver.length > 0) return;

      const grid = worldToGrid(pointer.worldX, pointer.worldY, this.originX, this.originY);
      if (isInGridBounds(grid.col, grid.row, OFFICE_COLS, OFFICE_ROWS)) {
        const hitItem = OFFICE_ITEMS.find((i) => i.col === grid.col && i.row === grid.row);
        if (hitItem) {
          gameService.selectOfficeItem(hitItem.id);
          return;
        }
      }
      gameService.clearSelection();
    };
    this.input.on('pointerup', this.onGroundPointerUp);
  }

  bindEventBus() {
    this.unsubscribers.push(
      gameEventBus.on(GAME_EVENTS.SCENE_CHANGED, ({ scene }) => {
        if (scene === 'city' && this.scene.isActive('OfficeScene')) {
          this.scene.start('CityScene');
        }
      }),
      gameEventBus.on(GAME_EVENTS.ENTITY_SELECTED, (entity) => {
        this.selectedItemId = entity?.kind === 'office_item' ? entity.id : null;
        this.refreshSelectionVisual();
      }),
      gameEventBus.on(GAME_EVENTS.STATE_CHANGED, (snapshot) => {
        if (this.wallTitle) {
          this.wallTitle.setText(snapshot.company.name.toUpperCase());
        }
      }),
      gameEventBus.on(GAME_EVENTS.CAMERA_ZOOM_DELTA, ({ delta }) => {
        this.cameraController.adjustZoom(delta);
      }),
      gameEventBus.on(GAME_EVENTS.CAMERA_RESET, () => {
        this.cameraController.reset(true);
      })
    );
  }

  update(_time, delta) {
    this.cameraController.update(delta);

    const { isPaused, speed } = gameService.getState().simulation;
    if (isPaused || speed <= 0) return;

    // Gentle living breathing idle motion on the founder character
    if (this.founderSprite) {
      this.idlePhase += (Math.min(delta, 50) / 1000) * speed * 3.2;
      this.founderSprite.y = Math.round(this.founderBaseY + Math.sin(this.idlePhase) * 0.9);
    }
  }

  cleanup() {
    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers = [];
    if (this.input && this.onGroundPointerUp) {
      this.input.off('pointerup', this.onGroundPointerUp);
    }
    if (this.cameraController) {
      this.cameraController.destroy();
    }
  }
}
