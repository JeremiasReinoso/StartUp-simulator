/**
 * Starter interactive isometric office definition (7x7 room).
 * Every piece of furniture represents a real gameplay object with concrete effects.
 */

export const OFFICE_COLS = 7;
export const OFFICE_ROWS = 7;

export function buildOfficeTiles() {
  const tiles = [];
  for (let row = 0; row < OFFICE_ROWS; row++) {
    const line = [];
    for (let col = 0; col < OFFICE_COLS; col++) {
      // Executive carpet zone near the founder & work area, warm wood elsewhere
      const isCarpet = col >= 2 && col <= 4 && row >= 2 && row <= 4;
      line.push({
        col,
        row,
        tileKey: isCarpet ? 'tile_office_carpet' : 'tile_office_wood',
      });
    }
    tiles.push(line);
  }
  return tiles;
}

export const OFFICE_ITEMS = [
  {
    id: 'eq_pc_basic_1',
    name: 'Estación de Trabajo Inicial',
    category: 'Equipamiento',
    col: 2,
    row: 2,
    spriteKey: 'furn_pc_basic',
    description: 'Escritorio con computadora básica del fundador. Base operativa para desarrollar prototipos y gestionar contratos.',
    effects: [
      { label: 'Productividad', value: '+10% base' },
      { label: 'Nivel', value: '1 / 3' },
      { label: 'Mantenimiento', value: '$25,00 / mes' },
    ],
  },
  {
    id: 'eq_chair_1',
    name: 'Silla Ergonómica Estándar',
    category: 'Mobiliario',
    col: 2,
    row: 3,
    spriteKey: 'furn_chair',
    description: 'Silla giratoria cómoda que reduce la fatiga diaria del equipo durante jornadas prolongadas.',
    effects: [
      { label: 'Motivación', value: '+5% base' },
      { label: 'Nivel', value: '1 / 3' },
    ],
  },
  {
    id: 'founder_avatar',
    name: 'Fundador / Dirección General',
    category: 'Equipo',
    col: 3,
    row: 3,
    spriteKey: 'char_founder',
    description: 'Tu representante dentro de la oficina. Coordina la operación inicial hasta que incorpores tus primeros empleados.',
    effects: [
      { label: 'Rol', value: 'Fundador / CEO' },
      { label: 'Estado', value: 'En oficina' },
      { label: 'Salario', value: 'Sin costo fijo inicial' },
    ],
  },
  {
    id: 'eq_whiteboard_1',
    name: 'Pizarra Kanban de Proyectos',
    category: 'Planificación',
    col: 4,
    row: 1,
    spriteKey: 'furn_whiteboard',
    description: 'Tablero visual donde se organizan los hitos de productos y las entregas de contratos.',
    effects: [
      { label: 'Organización', value: 'Seguimiento de entregas' },
      { label: 'Estado', value: 'Instalada' },
    ],
  },
  {
    id: 'eq_server_1',
    name: 'Rack Local de Desarrollo',
    category: 'Infraestructura',
    col: 1,
    row: 1,
    spriteKey: 'furn_server_rack',
    description: 'Servidor local para compilación, pruebas internas y control de versiones del equipo.',
    effects: [
      { label: 'Calidad de pruebas', value: '+5% estabilidad' },
      { label: 'Mantenimiento', value: '$40,00 / mes' },
    ],
  },
  {
    id: 'eq_coffee_1',
    name: 'Estación de Café',
    category: 'Bienestar',
    col: 5,
    row: 1,
    spriteKey: 'furn_coffee',
    description: 'Espacio de pausa y café para sostener el ánimo del equipo durante picos de trabajo.',
    effects: [
      { label: 'Motivación de oficina', value: '+3% diaria' },
      { label: 'Estado', value: 'Activa' },
    ],
  },
  {
    id: 'eq_plant_1',
    name: 'Planta de Interior',
    category: 'Ambiente',
    col: 1,
    row: 5,
    spriteKey: 'furn_plant',
    description: 'Detalle ambiental que aporta calidez a la oficina inicial.',
    effects: [
      { label: 'Ambiente', value: 'Agradable' },
    ],
  },
  // 3 Employee desk slots representing office capacity = 3
  {
    id: 'slot_emp_1',
    name: 'Puesto Disponible #1',
    category: 'Capacidad de Oficina',
    col: 4,
    row: 3,
    spriteKey: 'furn_slot_marker',
    isSlot: true,
    description: 'Espacio habilitado para contratar al primer empleado. El límite inicial de esta oficina es de 3 empleados.',
    effects: [
      { label: 'Estado', value: 'Libre (0 / 3 empleados)' },
      { label: 'Disponible desde', value: 'Etapa 2 (Contratación)' },
    ],
  },
  {
    id: 'slot_emp_2',
    name: 'Puesto Disponible #2',
    category: 'Capacidad de Oficina',
    col: 4,
    row: 5,
    spriteKey: 'furn_slot_marker',
    isSlot: true,
    description: 'Segundo puesto listo para ampliar el equipo técnico, de diseño o marketing.',
    effects: [
      { label: 'Estado', value: 'Libre' },
      { label: 'Disponible desde', value: 'Etapa 2 (Contratación)' },
    ],
  },
  {
    id: 'slot_emp_3',
    name: 'Puesto Disponible #3',
    category: 'Capacidad de Oficina',
    col: 2,
    row: 5,
    spriteKey: 'furn_slot_marker',
    isSlot: true,
    description: 'Tercer y último puesto de la oficina inicial. Para crecer más allá será necesario mudarse a una oficina mayor.',
    effects: [
      { label: 'Estado', value: 'Libre' },
      { label: 'Disponible desde', value: 'Etapa 2 (Contratación)' },
    ],
  },
];
