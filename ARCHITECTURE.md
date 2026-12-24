# Startup Simulator — Arquitectura Técnica

## 1. Principio rector: separación estricta de capas
Startup Simulator divide responsabilidades en cuatro capas aisladas:

1. **Motor de simulación (`src/engine/`)**
   - JavaScript puro (ES Modules), sin dependencias de React ni Phaser.
   - Contiene `prng.js`, `currency.js`, `calendar.js`, `initialState.js` y en las siguientes etapas los subsistemas de economía, empleados, productos, contratos, competidores y eventos.
   - 100% testeable directamente desde Node (`node --test`).

2. **Servicio central y bus de eventos (`src/services/`)**
   - `gameService.js` es la única puerta autorizada para validar y mutar estado.
   - `eventBus.js` sincroniza cambios entre el servicio, la UI React y las escenas de Phaser 3 sin acoplamiento circular.

3. **Interfaz React (`src/components/`, `src/store/`, `src/app/`)**
   - Se suscribe a snapshots inmutables mediante `useSyncExternalStore` (`useGameStore.js`).
   - Nunca modifica dinero, fecha ni entidades directamente; despacha comandos a `gameService`.

4. **Mundo isométrico Phaser 3 (`src/game/`)**
   - `BootScene`: precarga assets pixel art desde `public/assets/` aplicando filtro `NEAREST`.
   - `CityScene`: grilla isométrica 2:1 de 15×15 con 4 distritos, selección de edificios, tráfico y peatones.
   - `OfficeScene`: interior isométrico interactivo 7×7 con equipamiento, avatar del fundador y puestos disponibles.
   - `CameraController`: control reutilizable de paneo por arrastre/teclado, zoom con rueda/botones y enfoque programático.
   - `isoMath.js`: matemática isométrica pura (`gridToWorld`, `worldToGrid`, `getIsoDepth`) independiente de Phaser.

## 2. Organización de recursos gráficos
Todos los sprites pixel art se almacenan como PNG reales en `public/assets/`:
- `public/assets/tiles/`
- `public/assets/buildings/`
- `public/assets/furniture/`
- `public/assets/characters/`
- `public/assets/ui/`

El script `scripts/generate-pixel-assets.mjs` genera el set inicial coherente en estilo pixel art isométrico 2:1. Cualquier archivo PNG puede reemplazarse posteriormente por arte definitivo conservando su nombre de archivo sin tocar el código de escenas.

## 3. Compatibilidad Web, GitHub Pages y Tauri 2
- `vite.config.js` configura `base: process.env.VITE_BASE_URL || './'`, permitiendo despliegue estático en cualquier subruta de GitHub Pages y carga directa en Tauri 2.
- Cero backend y cero dependencias de red en tiempo de ejecución.
