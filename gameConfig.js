import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene.js';
import { CityScene } from '../scenes/CityScene.js';
import { OfficeScene } from '../scenes/OfficeScene.js';

export function createPhaserConfig(parentElement) {
  return {
    type: Phaser.AUTO,
    parent: parentElement,
    backgroundColor: '#0f141d',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: parentElement.clientWidth || 800,
      height: parentElement.clientHeight || 600,
    },
    scene: [BootScene, CityScene, OfficeScene],
  };
}
