import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig.js';
import { gameService } from '../services/gameService.js';
import { Compass, Minus, Plus, Building2, Map as MapIcon } from 'lucide-react';

/**
 * Thin React host mounting the Phaser 3 canvas and floating viewport camera controls.
 * Contains zero game or simulation logic.
 */
export function PhaserViewport({ activeScene, cameraZoom, isPaused }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || gameRef.current) return undefined;

    const game = new Phaser.Game(createPhaserConfig(el));
    gameRef.current = game;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && game.scale) {
          game.scale.resize(Math.floor(width), Math.floor(height));
        }
      }
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div className="viewport-wrapper" id="phaser-viewport-wrapper">
      <div className="viewport-canvas" ref={containerRef} id="phaser-canvas-container" />

      {/* Scene switcher pill + paused indicator */}
      <div className="viewport-hud-top">
        <div className="scene-switch-group" role="group" aria-label="Vista del mundo">
          <button
            type="button"
            id="btn-scene-city"
            className={`scene-switch-btn ${activeScene === 'city' ? 'is-active' : ''}`}
            onClick={() => gameService.returnToCity()}
          >
            <MapIcon size={14} />
            <span>Ciudad</span>
          </button>
          <button
            type="button"
            id="btn-scene-office"
            className={`scene-switch-btn ${activeScene === 'office' ? 'is-active' : ''}`}
            onClick={() => gameService.enterStarterOffice()}
          >
            <Building2 size={14} />
            <span>Mi Oficina</span>
          </button>
        </div>

        {isPaused && (
          <div className="paused-banner" id="viewport-paused-badge">
            SIMULACIÓN EN PAUSA
          </div>
        )}
      </div>

      {/* Camera zoom & recenter controls */}
      <div className="viewport-hud-bottom">
        <div className="viewport-hint">
          Arrastrar para mover · Rueda para zoom · Clic para seleccionar
        </div>
        <div className="camera-controls">
          <button
            type="button"
            id="btn-zoom-out"
            className="cam-btn"
            title="Alejar cámara"
            aria-label="Alejar cámara"
            onClick={() => gameService.adjustCameraZoom(-0.25)}
          >
            <Minus size={15} />
          </button>
          <span className="cam-zoom-label" id="camera-zoom-value">
            {Math.round(cameraZoom * 100)}%
          </span>
          <button
            type="button"
            id="btn-zoom-in"
            className="cam-btn"
            title="Acercar cámara"
            aria-label="Acercar cámara"
            onClick={() => gameService.adjustCameraZoom(0.25)}
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            id="btn-camera-reset"
            className="cam-btn"
            title="Centrar cámara"
            aria-label="Centrar cámara"
            onClick={() => gameService.resetCamera()}
          >
            <Compass size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
