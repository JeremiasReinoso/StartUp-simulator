import { Map as MapIcon, Building2 } from 'lucide-react';
import { gameService } from '../../services/gameService.js';

/**
 * Honest architectural status view for modules scheduled for Etapas 2 and 3.
 * Avoids displaying fabricated data or non-functional buttons.
 */
export function ModuleStatusView({ item }) {
  return (
    <section className="center-overlay-view" id={`module-view-${item.id}`}>
      <div className="view-header">
        <div>
          <h2 className="view-title">{item.label}</h2>
          <p className="view-subtitle">
            Módulo planificado para <strong>{item.stageLabel}</strong> — conectado al motor central de simulación sin datos simulados.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => gameService.returnToCity()}
          >
            <MapIcon size={14} />
            <span>Volver a la ciudad</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => gameService.enterStarterOffice()}
          >
            <Building2 size={14} />
            <span>Ir a la oficina</span>
          </button>
        </div>
      </div>

      <div className="surface-card" style={{ maxWidth: 680 }}>
        <h2>Alcance técnico definido</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0, marginBottom: 14 }}>
          {item.summary}
        </p>
        <ul className="surface-list">
          {item.highlights?.map((line) => (
            <li key={line} style={{ justifyContent: 'flex-start', color: 'var(--text-primary)' }}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
