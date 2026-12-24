import { ArrowRight, Building2, Compass, MapPin, X } from 'lucide-react';
import { CITY_BUILDINGS, ZONES } from '../../data/cityMapData.js';
import { OFFICE_ITEMS } from '../../data/officeData.js';
import { formatCents } from '../../engine/simulation/currency.js';
import { gameService } from '../../services/gameService.js';

const KEY_BUILDINGS = [
  'startup_office',
  'bldg_rival_innovator',
  'bldg_rival_aggressive',
  'bldg_rival_budget',
  'bldg_coworking',
  'bldg_datacenter_1',
];

export function ContextPanel({ state }) {
  const { selectedEntity, activeScene } = state.ui;

  if (selectedEntity?.kind === 'building') {
    const bldg = selectedEntity.data;
    const zone = ZONES[bldg.zone] || ZONES.tech;

    return (
      <aside className="context-panel" id="context-panel">
        <div className="context-header">
          <div>
            <div className="context-kicker">
              <span className="zone-dot" style={{ backgroundColor: zone.color }} />
              <span>{zone.name} · {bldg.category}</span>
            </div>
            <h2 className="context-title" id="context-selected-title">{bldg.name}</h2>
          </div>
          <button
            type="button"
            className="notif-dismiss"
            aria-label="Cerrar selección"
            onClick={() => gameService.clearSelection()}
          >
            <X size={15} />
          </button>
        </div>

        <p className="context-desc">{bldg.description}</p>

        <div className="stat-table">
          {bldg.stats.map((row) => (
            <div className="stat-row" key={row.label}>
              <span className="stat-row-label">{row.label}</span>
              <span className="stat-row-val mono">{row.value}</span>
            </div>
          ))}
          <div className="stat-row">
            <span className="stat-row-label">Coordenadas</span>
            <span className="stat-row-val mono">({bldg.col}, {bldg.row})</span>
          </div>
        </div>

        <div className="context-actions">
          {bldg.canEnterOffice && (
            <button
              type="button"
              id="btn-enter-office-context"
              className="btn btn-primary"
              onClick={() => gameService.enterStarterOffice()}
            >
              <Building2 size={15} />
              <span>Entrar a la oficina</span>
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => gameService.focusBuilding(bldg.id)}
          >
            <Compass size={14} />
            <span>Centrar cámara en edificio</span>
          </button>
        </div>
      </aside>
    );
  }

  if (selectedEntity?.kind === 'office_item') {
    const item = selectedEntity.data;
    return (
      <aside className="context-panel" id="context-panel">
        <div className="context-header">
          <div>
            <div className="context-kicker">
              <span className="zone-dot" style={{ backgroundColor: '#2ec492' }} />
              <span>Oficina Inicial · {item.category}</span>
            </div>
            <h2 className="context-title" id="context-selected-title">{item.name}</h2>
          </div>
          <button
            type="button"
            className="notif-dismiss"
            aria-label="Cerrar selección"
            onClick={() => gameService.clearSelection()}
          >
            <X size={15} />
          </button>
        </div>

        <p className="context-desc">{item.description}</p>

        <div className="stat-table">
          {item.effects.map((eff) => (
            <div className="stat-row" key={eff.label}>
              <span className="stat-row-label">{eff.label}</span>
              <span className="stat-row-val mono">{eff.value}</span>
            </div>
          ))}
        </div>

        <div className="context-actions">
          <button
            type="button"
            className="btn"
            onClick={() => gameService.returnToCity()}
          >
            <MapPin size={14} />
            <span>Volver al mapa de la ciudad</span>
          </button>
        </div>
      </aside>
    );
  }

  // Default contextual guide when nothing is selected
  if (activeScene === 'office') {
    const { office, employees } = state;
    return (
      <aside className="context-panel" id="context-panel">
        <div>
          <div className="context-kicker">
            <span className="zone-dot" style={{ backgroundColor: '#2ec492' }} />
            <span>Interior interactivo</span>
          </div>
          <h2 className="context-title">{office.name}</h2>
        </div>

        <p className="context-desc">
          Hacé clic en el escritorio, el servidor, el café o los puestos libres para inspeccionar sus efectos en la operación.
        </p>

        <div className="stat-table">
          <div className="stat-row">
            <span className="stat-row-label">Capacidad</span>
            <span className="stat-row-val mono">{employees.length} / {office.maxEmployees} empleados</span>
          </div>
          <div className="stat-row">
            <span className="stat-row-label">Alquiler mensual</span>
            <span className="stat-row-val mono">{formatCents(office.monthlyRentCents)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-row-label">Bono productividad</span>
            <span className="stat-row-val mono">+{office.productivityBonusPct}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-row-label">Bono motivación</span>
            <span className="stat-row-val mono">+{office.motivationBonusPct}%</span>
          </div>
        </div>

        <div>
          <div className="context-kicker">Objetos en la oficina</div>
          <div className="quick-jump-list">
            {OFFICE_ITEMS.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                className="quick-jump-btn"
                onClick={() => gameService.selectOfficeItem(item.id)}
              >
                <span>
                  {item.name}
                  <span className="quick-jump-sub">{item.category}</span>
                </span>
                <ArrowRight size={13} color="#6f8097" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  // Default City context panel
  const featuredBuildings = KEY_BUILDINGS
    .map((id) => CITY_BUILDINGS.find((b) => b.id === id))
    .filter(Boolean);

  return (
    <aside className="context-panel" id="context-panel">
      <div>
        <div className="context-kicker">
          <span className="zone-dot" style={{ backgroundColor: '#e5a93c' }} />
          <span>Mapa de la Ciudad</span>
        </div>
        <h2 className="context-title">Directorio Urbano</h2>
      </div>

      <p className="context-desc">
        Seleccioná cualquier edificio del mapa isométrico para inspeccionarlo, o usá los accesos directos para centrar la cámara.
      </p>

      <div className="legend-grid">
        {['tech', 'commercial', 'industrial', 'residential'].map((zoneKey) => (
          <div className="legend-chip" key={zoneKey}>
            <span className="zone-dot" style={{ backgroundColor: ZONES[zoneKey].color }} />
            <span>{ZONES[zoneKey].name.replace('Zona ', '')}</span>
          </div>
        ))}
      </div>

      <div>
        <div className="context-kicker">Puntos clave</div>
        <div className="quick-jump-list">
          {featuredBuildings.map((bldg) => (
            <button
              key={bldg.id}
              type="button"
              id={`quick-jump-${bldg.id}`}
              className="quick-jump-btn"
              onClick={() => gameService.focusBuilding(bldg.id)}
            >
              <span>
                {bldg.id === 'startup_office' ? `${state.company.name} (HQ)` : bldg.name}
                <span className="quick-jump-sub">{ZONES[bldg.zone].name} · {bldg.category}</span>
              </span>
              <ArrowRight size={13} color="#6f8097" />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
