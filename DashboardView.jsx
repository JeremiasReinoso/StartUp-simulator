import { Building2, Map as MapIcon, Settings2 } from 'lucide-react';
import { formatCents } from '../../engine/simulation/currency.js';
import { gameService } from '../../services/gameService.js';

export function DashboardView({ state, onOpenCompanyModal }) {
  const { company, economy, office, employees, competitors, calendar, meta } = state;

  return (
    <section className="center-overlay-view" id="dashboard-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">Resumen Ejecutivo — {company.name}</h2>
          <p className="view-subtitle">
            Fecha actual: {calendar.formatted} (Día {calendar.dayNumber}) · Semilla determinista: <span className="mono">{meta.seed}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn" onClick={onOpenCompanyModal}>
            <Settings2 size={14} />
            <span>Nueva empresa</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => gameService.returnToCity()}
          >
            <MapIcon size={14} />
            <span>Ver ciudad</span>
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-label">Capital Disponible</div>
          <div className="kpi-card-value mono" style={{ color: 'var(--accent-emerald)' }}>
            {formatCents(economy.cashCents)}
          </div>
          <div className="kpi-card-note">Almacenado en centavos enteros exactos</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-label">Oficina Actual</div>
          <div className="kpi-card-value">Nivel {office.level}</div>
          <div className="kpi-card-note">Alquiler base: {formatCents(office.monthlyRentCents)} / mes</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-label">Equipo Contratado</div>
          <div className="kpi-card-value mono">{employees.length} / {office.maxEmployees}</div>
          <div className="kpi-card-note">Contratación habilitada en Etapa 2</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-label">Competidores Activos</div>
          <div className="kpi-card-value mono">{competitors.length}</div>
          <div className="kpi-card-note">Sedes visibles en la ciudad isométrica</div>
        </div>
      </div>

      <div className="section-grid">
        <div className="surface-card">
          <h2>Empresas Rivales en la Ciudad</h2>
          <ul className="surface-list">
            {competitors.map((rival) => (
              <li key={rival.id}>
                <div>
                  <strong style={{ display: 'block', fontSize: 12.5 }}>{rival.name}</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Estrategia: {rival.strategyLabel} · Cuota base {rival.marketSharePct}%
                  </span>
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '5px 9px', fontSize: 11.5 }}
                  onClick={() => gameService.focusBuilding(rival.buildingId)}
                >
                  Ubicar sede
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card">
          <h2>Accesos Rápidos de Etapa 1</h2>
          <ul className="surface-list">
            <li>
              <div>
                <strong style={{ display: 'block', fontSize: 12.5 }}>Ciudad Isométrica</strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  4 distritos, 15 edificios interactivos, tráfico y peatones.
                </span>
              </div>
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 9px', fontSize: 11.5 }}
                onClick={() => gameService.returnToCity()}
              >
                <MapIcon size={13} />
                <span>Abrir</span>
              </button>
            </li>
            <li>
              <div>
                <strong style={{ display: 'block', fontSize: 12.5 }}>Oficina Inicial Interactiva</strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Inspeccioná equipamiento, efectos y los 3 puestos de expansión.
                </span>
              </div>
              <button
                type="button"
                className="btn"
                style={{ padding: '5px 9px', fontSize: 11.5 }}
                onClick={() => gameService.enterStarterOffice()}
              >
                <Building2 size={13} />
                <span>Entrar</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
