import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore.js';
import { gameService } from '../services/gameService.js';
import { NAVIGATION_ITEMS } from '../data/navigationData.js';
import { TopBar } from '../components/layout/TopBar.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { ContextPanel } from '../components/layout/ContextPanel.jsx';
import { NewGameModal } from '../components/layout/NewGameModal.jsx';
import { DashboardView } from '../components/dashboard/DashboardView.jsx';
import { ModuleStatusView } from '../components/common/ModuleStatusView.jsx';
import { PhaserViewport } from '../game/PhaserViewport.jsx';

export function App() {
  const state = useGameStore();
  const [companyModalOpen, setCompanyModalOpen] = useState(false);

  // Allow Spacebar to toggle pause when not typing in an input
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.code !== 'Space') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      event.preventDefault();
      gameService.togglePause();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const { activeSection, activeScene, cameraZoom } = state.ui;
  const isWorldSection = activeSection === 'city' || activeSection === 'office';
  const activeNavItem = NAVIGATION_ITEMS.find((i) => i.id === activeSection);

  return (
    <div className="app-shell">
      <TopBar
        state={state}
        onOpenCompanyModal={() => setCompanyModalOpen(true)}
      />

      <div className="app-workspace">
        <Sidebar activeSection={activeSection} seed={state.meta.seed} />

        <main className="center-stage" id="center-stage">
          <PhaserViewport
            activeScene={activeScene}
            cameraZoom={cameraZoom}
            isPaused={state.simulation.isPaused}
          />

          {!isWorldSection && activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              onOpenCompanyModal={() => setCompanyModalOpen(true)}
            />
          )}

          {!isWorldSection && activeSection !== 'dashboard' && activeNavItem && (
            <ModuleStatusView item={activeNavItem} />
          )}
        </main>

        <ContextPanel state={state} />
      </div>

      {companyModalOpen && (
        <NewGameModal
          initialName={state.company.name}
          initialSeed={state.meta.seed}
          canDismiss
          onClose={() => setCompanyModalOpen(false)}
        />
      )}
    </div>
  );
}
