import { useState } from 'react';
import { gameService } from '../../services/gameService.js';

export function NewGameModal({ initialName, initialSeed, canDismiss, onClose }) {
  const [companyName, setCompanyName] = useState(initialName || 'Vértice Labs');
  const [seed, setSeed] = useState(initialSeed || 'STARTUP-2026');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const result = gameService.createNewCompany({ companyName, seed });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    onClose();
  }

  return (
    <div className="modal-backdrop" id="new-game-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <form className="modal-card" onSubmit={handleSubmit}>
        <h2 className="modal-title" id="modal-heading">Fundar tu Empresa Tecnológica</h2>
        <p className="modal-desc">
          Elegí el nombre de tu compañía y una semilla determinista para iniciar la partida en tu oficina inicial.
        </p>

        <div className="form-field">
          <label htmlFor="input-company-name">Nombre de la empresa</label>
          <input
            id="input-company-name"
            className="form-input"
            type="text"
            value={companyName}
            maxLength={36}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Ej. Vértice Labs"
            autoFocus
          />
        </div>

        <div className="form-field">
          <label htmlFor="input-game-seed">Semilla determinista (PRNG reproducible)</label>
          <input
            id="input-game-seed"
            className="form-input mono"
            type="text"
            value={seed}
            maxLength={32}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="STARTUP-2026"
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-summary">
          <span style={{ color: 'var(--text-muted)' }}>Capital inicial ficticio</span>
          <strong className="mono" style={{ color: 'var(--accent-emerald)' }}>$25.000,00</strong>
        </div>

        <div className="modal-footer">
          {canDismiss && (
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
          )}
          <button type="submit" id="btn-confirm-company" className="btn btn-primary">
            Comenzar partida
          </button>
        </div>
      </form>
    </div>
  );
}
