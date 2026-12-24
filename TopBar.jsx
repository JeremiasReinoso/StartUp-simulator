import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  FastForward,
  Pause,
  Pencil,
  Play,
  SkipForward,
  Wallet,
  TrendingUp,
  TrendingDown,
  X,
} from 'lucide-react';
import { formatCents } from '../../engine/simulation/currency.js';
import { SPEED_LEVELS } from '../../engine/simulation/initialState.js';
import { gameService } from '../../services/gameService.js';

export function TopBar({ state, onOpenCompanyModal }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const { company, economy, simulation, calendar, notifications, unreadNotificationsCount } = state;

  return (
    <header className="topbar" id="topbar">
      <div className="topbar-brand">
        <div className="brand-mark" aria-hidden="true">
          <Building2 size={17} />
        </div>
        <button
          type="button"
          id="btn-company-config"
          className="company-trigger"
          onClick={onOpenCompanyModal}
          title="Configurar empresa o iniciar nueva partida"
        >
          <span className="company-name-row">
            <h1 className="company-name">{company.name}</h1>
            <Pencil size={11} color="#6f8097" />
          </span>
          <span className="company-sub">Startup Simulator · Etapa 1</span>
        </button>
      </div>

      <div className="topbar-metrics">
        <div className="metric-pill" id="metric-capital">
          <Wallet size={15} color="#2ec492" />
          <div>
            <span className="metric-label">Capital</span>
            <span className="metric-value is-positive mono">
              {formatCents(economy.cashCents)}
            </span>
          </div>
        </div>

        <div className="metric-pill" id="metric-income" title="Ingresos acumulados (motor económico diario en Etapa 2)">
          <TrendingUp size={15} color="#65a8de" />
          <div>
            <span className="metric-label">Ingresos</span>
            <span className="metric-value mono">
              {formatCents(economy.totalIncomeCents)}
            </span>
          </div>
        </div>

        <div className="metric-pill" id="metric-expenses" title="Gastos acumulados (motor económico diario en Etapa 2)">
          <TrendingDown size={15} color="#e5a93c" />
          <div>
            <span className="metric-label">Gastos</span>
            <span className="metric-value is-expense mono">
              {formatCents(economy.totalExpensesCents)}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-controls">
        <div className="calendar-chip" id="game-date-display">
          <Calendar size={14} />
          <span className="calendar-day mono">{calendar.formatted}</span>
          <span>· Día {calendar.dayNumber}</span>
        </div>

        <div className="speed-group" role="group" aria-label="Velocidad de simulación">
          <button
            type="button"
            id="btn-speed-pause"
            className={`speed-btn is-paused ${simulation.isPaused ? 'is-active' : ''}`}
            onClick={() => gameService.setSpeed(SPEED_LEVELS.PAUSED)}
            title="Pausar simulación"
            aria-label="Pausar simulación"
          >
            <Pause size={13} />
          </button>
          <button
            type="button"
            id="btn-speed-1x"
            className={`speed-btn ${!simulation.isPaused && simulation.speed === SPEED_LEVELS.NORMAL ? 'is-active' : ''}`}
            onClick={() => gameService.setSpeed(SPEED_LEVELS.NORMAL)}
            title="Velocidad normal (1x)"
          >
            <Play size={12} />
            <span>1x</span>
          </button>
          <button
            type="button"
            id="btn-speed-2x"
            className={`speed-btn ${!simulation.isPaused && simulation.speed === SPEED_LEVELS.FAST ? 'is-active' : ''}`}
            onClick={() => gameService.setSpeed(SPEED_LEVELS.FAST)}
            title="Velocidad rápida (2x)"
          >
            <FastForward size={12} />
            <span>2x</span>
          </button>
          <button
            type="button"
            id="btn-speed-4x"
            className={`speed-btn ${!simulation.isPaused && simulation.speed === SPEED_LEVELS.VERY_FAST ? 'is-active' : ''}`}
            onClick={() => gameService.setSpeed(SPEED_LEVELS.VERY_FAST)}
            title="Velocidad muy rápida (4x)"
          >
            <SkipForward size={12} />
            <span>4x</span>
          </button>
        </div>

        <div className="notif-wrap" ref={notifRef}>
          <button
            type="button"
            id="btn-notifications"
            className="icon-btn"
            aria-label="Notificaciones"
            onClick={() => setNotifOpen((prev) => !prev)}
          >
            <Bell size={16} />
            {unreadNotificationsCount > 0 && (
              <span className="notif-badge">{unreadNotificationsCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-popover" id="notifications-popover">
              <div className="notif-header">
                <h3>Notificaciones</h3>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => gameService.markAllNotificationsRead()}
                  >
                    Marcar leídas
                  </button>
                )}
              </div>
              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">Sin notificaciones pendientes.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`notif-item ${!n.read ? 'is-unread' : ''}`}>
                      <div>
                        <p className="notif-item-title">{n.title}</p>
                        <p className="notif-item-msg">{n.message}</p>
                      </div>
                      <button
                        type="button"
                        className="notif-dismiss"
                        aria-label="Descartar notificación"
                        onClick={() => gameService.dismissNotification(n.id)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
