/**
 * City isometric map definition (15x15 grid).
 * Divided into 4 distinct districts connected by two main avenues (col=7, row=7).
 */

export const CITY_COLS = 15;
export const CITY_ROWS = 15;

export const ZONES = Object.freeze({
  tech: {
    id: 'tech',
    name: 'Zona Tecnológica',
    color: '#2ec492',
    description: 'Distrito de startups, centros de desarrollo y sedes de software.',
  },
  commercial: {
    id: 'commercial',
    name: 'Zona Comercial',
    color: '#e5a93c',
    description: 'Oficinas comerciales, espacios coworking y clientes corporativos.',
  },
  industrial: {
    id: 'industrial',
    name: 'Zona Industrial',
    color: '#7a95b3',
    description: 'Datacenters, laboratorios de hardware e infraestructura logística.',
  },
  residential: {
    id: 'residential',
    name: 'Zona Residencial',
    color: '#5ca372',
    description: 'Viviendas urbanas, parques y áreas donde vive el talento local.',
  },
  transit: {
    id: 'transit',
    name: 'Red Vial',
    color: '#8d97a8',
    description: 'Avenidas principales que conectan los cuatro distritos de la ciudad.',
  },
});

export function getZoneAt(col, row) {
  if (col === 7 || row === 7 || col === 0 || row === 0 || col === 14 || row === 14) {
    if (col === 7 || row === 7) return 'transit';
  }
  if (col < 7 && row < 7) return 'tech';
  if (col > 7 && row < 7) return 'commercial';
  if (col < 7 && row > 7) return 'industrial';
  return 'residential';
}

/**
 * Generates the base terrain tile key for each (col, row).
 */
export function buildCityTiles() {
  const tiles = [];
  for (let row = 0; row < CITY_ROWS; row++) {
    const line = [];
    for (let col = 0; col < CITY_COLS; col++) {
      let tileKey = 'tile_grass';
      if (col === 7 && row === 7) {
        tileKey = 'tile_road_cross';
      } else if (row === 7) {
        tileKey = 'tile_road_ew';
      } else if (col === 7) {
        tileKey = 'tile_road_ns';
      } else {
        const zone = getZoneAt(col, row);
        if (zone === 'tech') {
          tileKey = (col >= 2 && col <= 5 && row >= 2 && row <= 5) ? 'tile_plaza_tech' : 'tile_pavement';
          if ((col === 1 && row === 1) || (col === 1 && row === 6)) tileKey = 'tile_grass';
        } else if (zone === 'commercial') {
          tileKey = 'tile_pavement';
          if (col === 13 && (row === 1 || row === 5)) tileKey = 'tile_grass';
        } else if (zone === 'industrial') {
          tileKey = 'tile_industrial_pad';
          if (col === 1 && row === 13) tileKey = 'tile_grass';
        } else {
          // Residential district with central green park feel
          tileKey = (col >= 10 && col <= 12 && row >= 10 && row <= 12) ? 'tile_grass' : 'tile_pavement';
          if (col === 13 || row === 13) tileKey = 'tile_grass';
        }
      }
      line.push({ col, row, tileKey, zone: getZoneAt(col, row) });
    }
    tiles.push(line);
  }
  return tiles;
}

/**
 * Interactive buildings placed on the isometric city grid.
 */
export const CITY_BUILDINGS = [
  // ZONA TECNOLÓGICA
  {
    id: 'startup_office',
    name: 'Tu Oficina Inicial',
    category: 'Sede Propia',
    ownerType: 'player',
    zone: 'tech',
    col: 5,
    row: 5,
    spriteKey: 'bldg_startup_office',
    canEnterOffice: true,
    description: 'Loft tecnológico equipado con espacio para hasta 3 puestos de trabajo. Desde acá construís tu empresa paso a paso.',
    stats: [
      { label: 'Nivel de oficina', value: 'Nivel 1 (Inicial)' },
      { label: 'Capacidad', value: 'Hasta 3 empleados' },
      { label: 'Alquiler mensual', value: '$1.200,00' },
      { label: 'Estado', value: 'Operativa' },
    ],
  },
  {
    id: 'bldg_rival_innovator',
    name: 'Sede NovaCore Labs',
    category: 'Empresa Rival',
    ownerType: 'rival',
    rivalId: 'rival_novacore',
    zone: 'tech',
    col: 2,
    row: 2,
    spriteKey: 'bldg_rival_innovator',
    description: 'Competidor de perfil Innovador. Invierte fuerte en calidad técnica y productos premium de alto margen.',
    stats: [
      { label: 'Estrategia', value: 'Innovador' },
      { label: 'Reputación base', value: '48 / 100' },
      { label: 'Cuota inicial', value: '32%' },
      { label: 'Simulación IA', value: 'Activa en Etapa 3' },
    ],
  },
  {
    id: 'bldg_rival_aggressive',
    name: 'Torre Apex Dynamics',
    category: 'Empresa Rival',
    ownerType: 'rival',
    rivalId: 'rival_apex',
    zone: 'tech',
    col: 2,
    row: 5,
    spriteKey: 'bldg_rival_aggressive',
    description: 'Competidor Agresivo enfocado en capturar cuota de mercado rápido mediante expansión y marketing intensivo.',
    stats: [
      { label: 'Estrategia', value: 'Agresivo' },
      { label: 'Reputación base', value: '44 / 100' },
      { label: 'Cuota inicial', value: '38%' },
      { label: 'Simulación IA', value: 'Activa en Etapa 3' },
    ],
  },
  {
    id: 'bldg_tech_hub_1',
    name: 'Torre Distrito Norte',
    category: 'Complejo Tecnológico',
    ownerType: 'city',
    zone: 'tech',
    col: 5,
    row: 2,
    spriteKey: 'bldg_tech_tower',
    description: 'Edificio de oficinas de alta capacidad disponible en futuras expansiones cuando tu empresa supere su oficina inicial.',
    stats: [
      { label: 'Capacidad estimada', value: '12 puestos' },
      { label: 'Distrito', value: 'Zona Tecnológica' },
      { label: 'Disponibilidad', value: 'Expansión futura' },
    ],
  },

  // ZONA COMERCIAL
  {
    id: 'bldg_coworking',
    name: 'Hub Coworking Central',
    category: 'Centro de Negocios',
    ownerType: 'city',
    zone: 'commercial',
    col: 9,
    row: 5,
    spriteKey: 'bldg_coworking',
    description: 'Punto de encuentro de clientes, freelancers y pequeños estudios donde surgen contratos comerciales.',
    stats: [
      { label: 'Actividad', value: 'Generación de contratos' },
      { label: 'Distrito', value: 'Zona Comercial' },
      { label: 'Tráfico diario', value: 'Alto' },
    ],
  },
  {
    id: 'bldg_rival_budget',
    name: 'Complejo ByteValue Corp',
    category: 'Empresa Rival',
    ownerType: 'rival',
    rivalId: 'rival_bytevalue',
    zone: 'commercial',
    col: 12,
    row: 2,
    spriteKey: 'bldg_rival_budget',
    description: 'Competidor de perfil Económico. Compite por volumen ofreciendo software funcional a precios agresivamente bajos.',
    stats: [
      { label: 'Estrategia', value: 'Económico' },
      { label: 'Reputación base', value: '36 / 100' },
      { label: 'Cuota inicial', value: '30%' },
      { label: 'Simulación IA', value: 'Activa en Etapa 3' },
    ],
  },
  {
    id: 'bldg_shop_1',
    name: 'Café & Bistro Distrito',
    category: 'Comercio Urbano',
    ownerType: 'city',
    zone: 'commercial',
    col: 9,
    row: 2,
    spriteKey: 'bldg_commercial_shop',
    description: 'Local comercial de alto movimiento que aporta vida urbana y reuniones informales con clientes.',
    stats: [
      { label: 'Categoría', value: 'Servicios y gastronomía' },
      { label: 'Distrito', value: 'Zona Comercial' },
    ],
  },
  {
    id: 'bldg_shop_2',
    name: 'Galería Mercantil Este',
    category: 'Comercio Urbano',
    ownerType: 'city',
    zone: 'commercial',
    col: 12,
    row: 5,
    spriteKey: 'bldg_commercial_shop',
    description: 'Centro comercial con pymes locales que demandan aplicaciones digitales y soluciones SaaS.',
    stats: [
      { label: 'Categoría', value: 'Demanda B2B local' },
      { label: 'Distrito', value: 'Zona Comercial' },
    ],
  },

  // ZONA INDUSTRIAL
  {
    id: 'bldg_datacenter_1',
    name: 'Datacenter Metro-1',
    category: 'Infraestructura Cloud',
    ownerType: 'city',
    zone: 'industrial',
    col: 5,
    row: 9,
    spriteKey: 'bldg_datacenter',
    description: 'Centro de datos local que provee capacidad de servidores para productos SaaS publicados.',
    stats: [
      { label: 'Función', value: 'Alojamiento y latencia local' },
      { label: 'Distrito', value: 'Zona Industrial' },
      { label: 'Estado de red', value: '99,9% operativa' },
    ],
  },
  {
    id: 'bldg_warehouse_1',
    name: 'Laboratorio de Hardware Sur',
    category: 'Taller Técnico',
    ownerType: 'city',
    zone: 'industrial',
    col: 2,
    row: 9,
    spriteKey: 'bldg_warehouse',
    description: 'Proveedor regional de estaciones de trabajo, servidores y equipamiento para oficinas tecnológicas.',
    stats: [
      { label: 'Rubro', value: 'Equipamiento de oficina' },
      { label: 'Distrito', value: 'Zona Industrial' },
    ],
  },
  {
    id: 'bldg_datacenter_2',
    name: 'Nodo Energético Oeste',
    category: 'Infraestructura',
    ownerType: 'city',
    zone: 'industrial',
    col: 3,
    row: 12,
    spriteKey: 'bldg_datacenter',
    description: 'Subestación y respaldo energético que abastece la zona tecnológica e industrial.',
    stats: [
      { label: 'Rubro', value: 'Energía y respaldo' },
      { label: 'Distrito', value: 'Zona Industrial' },
    ],
  },

  // ZONA RESIDENCIAL
  {
    id: 'bldg_apt_1',
    name: 'Residencias Alameda',
    category: 'Complejo Residencial',
    ownerType: 'city',
    zone: 'residential',
    col: 9,
    row: 9,
    spriteKey: 'bldg_apartment',
    description: 'Edificio residencial a pocas cuadras del distrito tech donde viven desarrolladores y diseñadores.',
    stats: [
      { label: 'Población estimada', value: '140 habitantes' },
      { label: 'Distrito', value: 'Zona Residencial' },
    ],
  },
  {
    id: 'bldg_apt_2',
    name: 'Torre Parque Verde',
    category: 'Complejo Residencial',
    ownerType: 'city',
    zone: 'residential',
    col: 13,
    row: 9,
    spriteKey: 'bldg_apartment',
    description: 'Apartamentos modernos frente al parque del barrio residencial.',
    stats: [
      { label: 'Población estimada', value: '120 habitantes' },
      { label: 'Distrito', value: 'Zona Residencial' },
    ],
  },
  {
    id: 'bldg_house_1',
    name: 'Casas del Barrio Sur',
    category: 'Viviendas',
    ownerType: 'city',
    zone: 'residential',
    col: 9,
    row: 12,
    spriteKey: 'bldg_townhouse',
    description: 'Conjunto de casas urbanas que forman el corazón tranquilo de la zona residencial.',
    stats: [
      { label: 'Categoría', value: 'Vivienda familiar' },
      { label: 'Distrito', value: 'Zona Residencial' },
    ],
  },
  {
    id: 'bldg_house_2',
    name: 'Casas Mirador Este',
    category: 'Viviendas',
    ownerType: 'city',
    zone: 'residential',
    col: 13,
    row: 12,
    spriteKey: 'bldg_townhouse',
    description: 'Zona residencial consolidada con acceso directo a la avenida central.',
    stats: [
      { label: 'Categoría', value: 'Vivienda familiar' },
      { label: 'Distrito', value: 'Zona Residencial' },
    ],
  },
];

/**
 * Environmental props (trees, benches, billboards) for visual life and depth.
 */
export const CITY_PROPS = [
  // Tech district greenery & signage
  { id: 'prop_t1', col: 1, row: 1, spriteKey: 'prop_tree' },
  { id: 'prop_t2', col: 1, row: 6, spriteKey: 'prop_tree' },
  { id: 'prop_b1', col: 6, row: 3, spriteKey: 'prop_billboard' },
  { id: 'prop_t3', col: 4, row: 3, spriteKey: 'prop_tree' },
  // Commercial signage & street furniture
  { id: 'prop_b2', col: 8, row: 3, spriteKey: 'prop_billboard' },
  { id: 'prop_t4', col: 13, row: 1, spriteKey: 'prop_tree' },
  { id: 'prop_t5', col: 13, row: 5, spriteKey: 'prop_tree' },
  { id: 'prop_bench_c1', col: 10, row: 4, spriteKey: 'prop_park_bench' },
  // Industrial edge tree
  { id: 'prop_t6', col: 1, row: 13, spriteKey: 'prop_tree' },
  { id: 'prop_t7', col: 6, row: 12, spriteKey: 'prop_tree' },
  // Residential park
  { id: 'prop_t8', col: 10, row: 10, spriteKey: 'prop_tree' },
  { id: 'prop_t9', col: 12, row: 10, spriteKey: 'prop_tree' },
  { id: 'prop_t10', col: 11, row: 12, spriteKey: 'prop_tree' },
  { id: 'prop_bench_r1', col: 11, row: 11, spriteKey: 'prop_park_bench' },
  { id: 'prop_t11', col: 13, row: 13, spriteKey: 'prop_tree' },
];

/**
 * Road lanes for ambient pixel-art vehicles.
 * Vehicles traverse col=7 (NS) or row=7 (EW) with clean lane offsets.
 */
export const VEHICLE_ROUTES = [
  { axis: 'ew', fixed: 7, dir: 1, laneOffset: 0.16, spriteBase: 'veh_sedan', dirKey: 'se', startPos: 1.5, speed: 1.35 },
  { axis: 'ew', fixed: 7, dir: -1, laneOffset: -0.16, spriteBase: 'veh_teal', dirKey: 'nw', startPos: 12.2, speed: 1.15 },
  { axis: 'ns', fixed: 7, dir: 1, laneOffset: -0.16, spriteBase: 'veh_van', dirKey: 'sw', startPos: 2.8, speed: 0.95 },
  { axis: 'ns', fixed: 7, dir: -1, laneOffset: 0.16, spriteBase: 'veh_sedan', dirKey: 'ne', startPos: 11.4, speed: 1.25 },
  { axis: 'ew', fixed: 7, dir: 1, laneOffset: 0.16, spriteBase: 'veh_van', dirKey: 'se', startPos: 8.6, speed: 1.0 },
];

/**
 * Sidewalk patrol routes for ambient pedestrians.
 */
export const PEDESTRIAN_ROUTES = [
  { spriteKey: 'char_ped_a', waypoints: [{ col: 6.4, row: 1.2 }, { col: 6.4, row: 6.4 }, { col: 1.4, row: 6.4 }], speed: 0.55 },
  { spriteKey: 'char_ped_b', waypoints: [{ col: 8.4, row: 1.5 }, { col: 8.4, row: 6.4 }, { col: 12.8, row: 6.4 }], speed: 0.48 },
  { spriteKey: 'char_ped_c', waypoints: [{ col: 8.4, row: 8.4 }, { col: 12.5, row: 8.4 }, { col: 12.5, row: 12.5 }, { col: 8.4, row: 12.5 }], speed: 0.44 },
  { spriteKey: 'char_ped_a', waypoints: [{ col: 6.4, row: 8.4 }, { col: 6.4, row: 13.2 }], speed: 0.52 },
];
