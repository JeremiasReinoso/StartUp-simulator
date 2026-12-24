import Phaser from 'phaser';
import { PIXEL_ART_ASSETS } from '../config/assetManifest.js';
import { gameService } from '../../services/gameService.js';

/**
 * Preloads all pixel-art PNG assets and enforces nearest-neighbor filtering
 * for crisp pixel art at every zoom level.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    for (const asset of PIXEL_ART_ASSETS) {
      this.load.image(asset.key, asset.path);
    }
  }

  create() {
    // Enforce crisp pixel-art texture filtering across all loaded textures
    for (const asset of PIXEL_ART_ASSETS) {
      const texture = this.textures.get(asset.key);
      if (texture && texture.setFilter) {
        texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    }

    const activeScene = gameService.getState().ui.activeScene;
    this.scene.start(activeScene === 'office' ? 'OfficeScene' : 'CityScene');
  }
}
