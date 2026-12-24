/**
 * Central asset manifest for Startup Simulator.
 * All visual assets live under public/assets/ and can be replaced directly with
 * custom pixel-art PNG files without modifying scene code.
 */

const baseUrl = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL)
  ? import.meta.env.BASE_URL
  : './';

function assetPath(relPath) {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}assets/${relPath}`;
}

export const PIXEL_ART_ASSETS = [
  // Isometric terrain & office floor tiles
  { key: 'tile_grass', path: assetPath('tiles/tile_grass.png') },
  { key: 'tile_pavement', path: assetPath('tiles/tile_pavement.png') },
  { key: 'tile_plaza_tech', path: assetPath('tiles/tile_plaza_tech.png') },
  { key: 'tile_industrial_pad', path: assetPath('tiles/tile_industrial_pad.png') },
  { key: 'tile_road_ew', path: assetPath('tiles/tile_road_ew.png') },
  { key: 'tile_road_ns', path: assetPath('tiles/tile_road_ns.png') },
  { key: 'tile_road_cross', path: assetPath('tiles/tile_road_cross.png') },
  { key: 'tile_office_wood', path: assetPath('tiles/tile_office_wood.png') },
  { key: 'tile_office_carpet', path: assetPath('tiles/tile_office_carpet.png') },

  // City buildings & props
  { key: 'bldg_startup_office', path: assetPath('buildings/bldg_startup_office.png') },
  { key: 'bldg_tech_tower', path: assetPath('buildings/bldg_tech_tower.png') },
  { key: 'bldg_rival_innovator', path: assetPath('buildings/bldg_rival_innovator.png') },
  { key: 'bldg_rival_aggressive', path: assetPath('buildings/bldg_rival_aggressive.png') },
  { key: 'bldg_rival_budget', path: assetPath('buildings/bldg_rival_budget.png') },
  { key: 'bldg_commercial_shop', path: assetPath('buildings/bldg_commercial_shop.png') },
  { key: 'bldg_coworking', path: assetPath('buildings/bldg_coworking.png') },
  { key: 'bldg_datacenter', path: assetPath('buildings/bldg_datacenter.png') },
  { key: 'bldg_warehouse', path: assetPath('buildings/bldg_warehouse.png') },
  { key: 'bldg_apartment', path: assetPath('buildings/bldg_apartment.png') },
  { key: 'bldg_townhouse', path: assetPath('buildings/bldg_townhouse.png') },
  { key: 'prop_tree', path: assetPath('buildings/prop_tree.png') },
  { key: 'prop_park_bench', path: assetPath('buildings/prop_park_bench.png') },
  { key: 'prop_billboard', path: assetPath('buildings/prop_billboard.png') },

  // Interactive office furniture
  { key: 'furn_pc_basic', path: assetPath('furniture/furn_pc_basic.png') },
  { key: 'furn_chair', path: assetPath('furniture/furn_chair.png') },
  { key: 'furn_plant', path: assetPath('furniture/furn_plant.png') },
  { key: 'furn_server_rack', path: assetPath('furniture/furn_server_rack.png') },
  { key: 'furn_coffee', path: assetPath('furniture/furn_coffee.png') },
  { key: 'furn_whiteboard', path: assetPath('furniture/furn_whiteboard.png') },
  { key: 'furn_slot_marker', path: assetPath('furniture/furn_slot_marker.png') },

  // Characters & vehicles
  { key: 'char_founder', path: assetPath('characters/char_founder.png') },
  { key: 'char_ped_a', path: assetPath('characters/char_ped_a.png') },
  { key: 'char_ped_b', path: assetPath('characters/char_ped_b.png') },
  { key: 'char_ped_c', path: assetPath('characters/char_ped_c.png') },
  { key: 'veh_sedan_ne', path: assetPath('characters/veh_sedan_ne.png') },
  { key: 'veh_sedan_nw', path: assetPath('characters/veh_sedan_nw.png') },
  { key: 'veh_sedan_se', path: assetPath('characters/veh_sedan_se.png') },
  { key: 'veh_sedan_sw', path: assetPath('characters/veh_sedan_sw.png') },
  { key: 'veh_teal_ne', path: assetPath('characters/veh_teal_ne.png') },
  { key: 'veh_teal_nw', path: assetPath('characters/veh_teal_nw.png') },
  { key: 'veh_teal_se', path: assetPath('characters/veh_teal_se.png') },
  { key: 'veh_teal_sw', path: assetPath('characters/veh_teal_sw.png') },
  { key: 'veh_van_ne', path: assetPath('characters/veh_van_ne.png') },
  { key: 'veh_van_nw', path: assetPath('characters/veh_van_nw.png') },
  { key: 'veh_van_se', path: assetPath('characters/veh_van_se.png') },
  { key: 'veh_van_sw', path: assetPath('characters/veh_van_sw.png') },
];
