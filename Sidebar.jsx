import {
  Building2,
  FileText,
  FlaskConical,
  Landmark,
  LayoutDashboard,
  Lock,
  Map as MapIcon,
  Package,
  Swords,
  TrendingUp,
  Users,
} from 'lucide-react';
import { NAVIGATION_ITEMS } from '../../data/navigationData.js';
import { gameService } from '../../services/gameService.js';

const ICONS = {
  LayoutDashboard,
  Map: MapIcon,
  Building2,
  Landmark,
  Users,
  Package,
  FileText,
  TrendingUp,
  Swords,
  FlaskConical,
};

export function Sidebar({ activeSection, seed }) {
  return (
    <aside className="sidebar" id="sidebar" aria-label="Navegación principal">
      <nav className="sidebar-nav">
        <div className="sidebar-group-label">Operación</div>
        {NAVIGATION_ITEMS.map((item) => {
          const IconComponent = ICONS[item.icon] || LayoutDashboard;
          const isLocked = item.status === 'locked';
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              id={`nav-${item.id}`}
              disabled={isLocked}
              className={`nav-item ${isActive ? 'is-active' : ''} ${isLocked ? 'is-locked' : ''}`}
              onClick={() => !isLocked && gameService.setActiveSection(item.id)}
              title={isLocked ? 'Bloqueado para futuras versiones' : item.label}
            >
              <span className="nav-item-left">
                <IconComponent size={15} className="nav-icon" />
                <span>{item.label}</span>
              </span>
              {isLocked ? (
                <Lock size={12} />
              ) : item.stageLabel ? (
                <span className="nav-stage-tag">{item.stageLabel}</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <p className="sidebar-footer-title">Arquitectura Local</p>
        <p className="sidebar-footer-meta mono">Semilla: {seed}</p>
        <p className="sidebar-footer-meta">Phaser 3 · Sin backend</p>
      </div>
    </aside>
  );
}
