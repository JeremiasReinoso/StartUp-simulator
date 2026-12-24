# Startup Simulator — Hoja de Ruta (Roadmap)

## Etapa 1 — Fundamentos (Completada)
- [x] Configuración de proyecto ES Modules con Vite, React, Phaser 3, Lucide React y Recharts.
- [x] Generador y catálogo modular de sprites pixel art isométricos reemplazables en `public/assets/`.
- [x] Interfaz principal oscura moderna (Barra superior, Panel lateral, Área central, Panel contextual, modal de creación de empresa).
- [x] Escena isométrica `CityScene` (4 distritos, 15 edificios interactivos, tráfico y peatones).
- [x] Escena isométrica `OfficeScene` (oficina inicial interactiva con equipamiento y 3 puestos disponibles).
- [x] Control de cámara (arrastre, teclado, zoom, enfoque y reseteo) y controles de velocidad/pausa.
- [x] Fundamentos del motor: PRNG determinista, moneda en centavos enteros, calendario por días, `GameService` y pruebas unitarias.

## Etapa 2 — Simulación Económica y Empleados (Siguiente)
- [ ] Reloj de simulación diaria desacoplado de los FPS (`SimulationClock`).
- [ ] Motor económico completo: flujo de caja, libro de transacciones, alquiler mensual, mantenimiento, impuestos ficticios y préstamos con intereses.
- [ ] Sistema de empleados (contratación hasta 3 puestos, salarios devengados diarios y liquidados mensualmente, habilidades, productividad, motivación, aumentos y despidos).
- [ ] Compra/mejora de equipamiento en la oficina con impacto real en productividad y caja.
- [ ] Conexión de Dashboard, Finanzas y Empleados a datos reales y gráficos Recharts.

## Etapa 3 — Jugabilidad Completa del MVP
- [ ] Sistema de productos (Software SaaS y Aplicaciones digitales en 5 estados de ciclo de vida).
- [ ] Sistema de contratos de clientes con fechas límite, calidad mínima y penalizaciones.
- [ ] Simulación autónoma basada en reglas de las 3 empresas rivales (NovaCore Labs, Apex Dynamics, ByteValue Corp).
- [ ] Sistema de 5 eventos dinámicos con decisiones del jugador.
- [ ] Pantalla de Mercado y Competidores con estadísticas comparativas.

## Etapa 4 — Persistencia, Optimización y Escritorio
- [ ] Guardado, carga y autoguardado versionado en IndexedDB (incluyendo estado del PRNG).
- [ ] Pruebas integradas de múltiples meses de simulación y validación de invariantes contables.
- [ ] Optimización de rendimiento y empaquetado web estático para GitHub Pages.
- [ ] Integración y configuración de escritorio con Tauri 2 (Linux y Windows).

## Post-MVP (Arquitectura preparada)
- Investigación y desarrollo (I+D) y árbol tecnológico.
- Mudanza a oficinas más grandes y expansión multi-sede.
- Bolsa de valores, fusiones y adquisiciones.
