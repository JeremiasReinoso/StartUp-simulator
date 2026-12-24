import Phaser from 'phaser';
import {
  buildCityTiles,
  CITY_BUILDINGS,
  CITY_COLS,
  CITY_PROPS,
  CITY_ROWS,
  PEDESTRIAN_ROUTES,
  VEHICLE_ROUTES,
  ZONES,
} from '../../data/cityMapData.js';
import {
  getIsoDepth,
  gridToWorld,
  HALF_TILE_H,
  HALF_TILE_W,
  isInGridBounds,
  worldToGrid,
} from '../iso/isoMath.js';
import { CameraController } from '../systems/CameraController.js';
import { AmbientVehicle } from '../entities/AmbientVehicle.js';
import { AmbientPedestrian } from '../entities/AmbientPedestrian.js';
import { GAME_EVENTS, gameEventBus } from '../../services/eventBus.js';
import { gameService } from '../../services/gameService.js';

/**
 * Interactive isometric pixel-art city scene with 4 districts, selectable buildings,
 * smooth pan/zoom camera, and ambient road/sidewalk traffic.
 */
export class CityScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CityScene' });
    this.originX = 0;
    this.originY = 96;
    this.buildingEntries = new Map();
    this.vehicles = [];
    this.pedestrians = [];
    this.unsubscribers = [];
    this.hoveredBuildingId = null;
    this.selectedBuildingId = null;
    this.lastClickInfo = { id: null, time: 0 };
  }

  create() {
    this.buildingEntries.clear();
    this.vehicles = [];
    this.pedestrians = [];
    this.unsubscribers = [];
    this.hoveredBuildingId = null;
    this.selectedBuildingId = gameService.getState().ui.selectedEntity?.kind === 'building'
      ? gameService.getState().ui.selectedEntity.id
      : null;

    this.cameras.main.setBackgroundColor('#0f141d');

    this.drawGroundGrid();
    this.drawDistrictLabels();
    this.drawProps();
    this.drawBuildings();
    this.createHighlights();
    this.createAmbientLife();

    const centerPoint = gridToWorld(7, 7, this.originX, this.originY);
    this.cameraController = new CameraController(this, {
      minZoom: 0.65,
      maxZoom: 2.5,
      defaultZoom: 0.95,
      defaultCenter: { x: centerPoint.x, y: centerPoint.y - 16 },
      bounds: { x: -720, y: -160, width: 1440, height: 940 },
    });

    this.bindPointerPicking();
    this.bindEventBus();
    this.refreshSelectionVisual();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
  }

  drawGroundGrid() {
    const tiles = buildCityTiles();
    for (let row = 0; row < CITY_ROWS; row++) {
      for (let col = 0; col < CITY_COLS; col++) {
        const cell = tiles[row][col];
        const { x, y } = gridToWorld(col, row, this.originX, this.originY);
        const tileSprite = this.add.image(x, y, cell.tileKey);
        tileSprite.setOrigin(0.5, 16 / 36);
        tileSprite.setDepth(getIsoDepth(col, row, 0));
      }
    }
  }

  drawDistrictLabels() {
    const markers = [
      { col: 0.2, row: 0.2, zone: ZONES.tech },
      { col: 14.3, row: 0.4, zone: ZONES.commercial },
      { col: 0.4, row: 14.3, zone: ZONES.industrial },
      { col: 14.2, row: 14.2, zone: ZONES.residential },
    ];

    for (const marker of markers) {
      const { x, y } = gridToWorld(marker.col, marker.row, this.originX, this.originY);
      const label = this.add.text(Math.round(x), Math.round(y), marker.zone.name.toUpperCase(), {
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '9px',
        color: '#dce4ef',
        backgroundColor: '#121824dd',
        padding: { x: 6, y: 2 },
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(9000);
    }
  }

  drawProps() {
    for (const prop of CITY_PROPS) {
      const { x, y } = gridToWorld(prop.col, prop.row, this.originX, this.originY);
      const sprite = this.add.image(Math.round(x), Math.round(y + 4), prop.spriteKey);
      sprite.setOrigin(0.5, 0.82);
      sprite.setDepth(getIsoDepth(prop.col, prop.row, 15));
    }
  }

  drawBuildings() {
    const companyName = gameService.getState().company.name;

    for (const bldg of CITY_BUILDINGS) {
      const { x, y } = gridToWorld(bldg.col, bldg.row, this.originX, this.originY);
      const sprite = this.add.image(Math.round(x), Math.round(y + 15), bldg.spriteKey);
      // Anchor near bottom base diamond of each building sprite
      sprite.setOrigin(0.5, 1 - 4 / sprite.height);
      sprite.setDepth(getIsoDepth(bldg.col, bldg.row, 28));
      sprite.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: 40 });

      sprite.on('pointerover', () => {
        this.hoveredBuildingId = bldg.id;
        this.drawHoverDiamond(bldg.col, bldg.row, bldg.ownerType === 'player' ? 0x2ec492 : 0xe5a93c);
        if (this.selectedBuildingId !== bldg.id) {
          sprite.setTint(0xe8f3ff);
        }
      });

      sprite.on('pointerout', () => {
        if (this.hoveredBuildingId === bldg.id) {
          this.hoveredBuildingId = null;
          this.hoverGraphics.clear();
        }
        if (this.selectedBuildingId !== bldg.id) {
          sprite.clearTint();
        }
      });

      sprite.on('pointerup', (pointer) => {
        if (this.cameraController.wasDragGesture() || pointer.rightButtonReleased()) return;
        const now = this.time.now;
        const isDoubleClick = this.lastClickInfo.id === bldg.id && (now - this.lastClickInfo.time) < 360;
        this.lastClickInfo = { id: bldg.id, time: now };

        gameService.selectBuilding(bldg.id);
        if (isDoubleClick && bldg.canEnterOffice) {
          gameService.enterStarterOffice();
        }
      });

      // Add subtle crisp overhead tag for Player HQ and Rival HQs
      let tagText = null;
      if (bldg.ownerType === 'player' || bldg.ownerType === 'rival') {
        const isPlayer = bldg.ownerType === 'player';
        const labelStr = isPlayer ? companyName : bldg.name.replace(/^Sede |^Torre |^Complejo /, '');
        tagText = this.add.text(
          Math.round(x),
          Math.round(y - sprite.height + 16),
          labelStr,
          {
            fontFamily: 'Inter, sans-serif',
            fontSize: '9px',
            fontStyle: '600',
            color: isPlayer ? '#0c1514' : '#e6edf5',
            backgroundColor: isPlayer ? '#2ec492' : '#1b2433dd',
            padding: { x: 5, y: 2 },
          }
        );
        tagText.setOrigin(0.5, 1);
        tagText.setDepth(9500);
      }

      this.buildingEntries.set(bldg.id, { bldg, sprite, tagText, x, y });
    }
  }

  createHighlights() {
    this.hoverGraphics = this.add.graphics();
    this.hoverGraphics.setDepth(5000);

    this.selectionGraphics = this.add.graphics();
    this.selectionGraphics.setDepth(5001);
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

  drawHoverDiamond(col, row, color) {
    this.drawDiamond(this.hoverGraphics, col, row, color, color, 0.18);
  }

  refreshSelectionVisual() {
    this.selectionGraphics.clear();
    for (const [id, entry] of this.buildingEntries.entries()) {
      if (id === this.selectedBuildingId) {
        const accent = entry.bldg.ownerType === 'player' ? 0x2ec492 : 0xe5a93c;
        this.drawDiamond(this.selectionGraphics, entry.bldg.col, entry.bldg.row, accent, accent, 0.24);
        entry.sprite.setTint(0xffffff);
      } else if (id !== this.hoveredBuildingId) {
        entry.sprite.clearTint();
      }
    }
  }

  createAmbientLife() {
    for (const route of VEHICLE_ROUTES) {
      this.vehicles.push(new AmbientVehicle(this, route, this.originX, this.originY));
    }
    for (const route of PEDESTRIAN_ROUTES) {
      this.pedestrians.push(new AmbientPedestrian(this, route, this.originX, this.originY));
    }
  }

  bindPointerPicking() {
    this.onGroundPointerUp = (pointer, currentlyOver) => {
      if (this.cameraController.wasDragGesture() || pointer.rightButtonReleased()) return;
      if (currentlyOver && currentlyOver.length > 0) return;

      const grid = worldToGrid(pointer.worldX, pointer.worldY, this.originX, this.originY);
      if (isInGridBounds(grid.col, grid.row, CITY_COLS, CITY_ROWS)) {
        const hitBuilding = CITY_BUILDINGS.find((b) => b.col === grid.col && b.row === grid.row);
        if (hitBuilding) {
          gameService.selectBuilding(hitBuilding.id);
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
        if (scene === 'office' && this.scene.isActive('CityScene')) {
          this.scene.start('OfficeScene');
        }
      }),
      gameEventBus.on(GAME_EVENTS.ENTITY_SELECTED, (entity) => {
        this.selectedBuildingId = entity?.kind === 'building' ? entity.id : null;
        this.refreshSelectionVisual();
      }),
      gameEventBus.on(GAME_EVENTS.STATE_CHANGED, (snapshot) => {
        const playerEntry = this.buildingEntries.get('startup_office');
        if (playerEntry?.tagText) {
          playerEntry.tagText.setText(snapshot.company.name);
        }
      }),
      gameEventBus.on(GAME_EVENTS.CAMERA_FOCUS, ({ col, row }) => {
        const pt = gridToWorld(col, row, this.originX, this.originY);
        this.cameraController.focusPoint(pt.x, pt.y - 16, true);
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
    const speedMultiplier = isPaused ? 0 : speed;
    if (speedMultiplier <= 0) return;

    const deltaSeconds = Math.min(delta, 50) / 1000;
    for (const vehicle of this.vehicles) {
      vehicle.update(deltaSeconds, speedMultiplier);
    }
    for (const ped of this.pedestrians) {
      ped.update(deltaSeconds, speedMultiplier);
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
    for (const v of this.vehicles) v.destroy();
    for (const p of this.pedestrians) p.destroy();
    this.vehicles = [];
    this.pedestrians = [];
  }
}
