import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useGameStore } from './stores/useGameStore';
import { MainMenu } from './features/main-menu/MainMenu';
import { ToastHost } from './components/ToastHost';

const ArchiveReaderApp = lazy(() =>
  import('./features/archive/ArchiveReaderApp').then((m) => ({ default: m.ArchiveReaderApp }))
);
const Headquarters = lazy(() =>
  import('./features/headquarters/Headquarters').then((m) => ({ default: m.Headquarters }))
);
const CaseBriefing = lazy(() =>
  import('./features/case-briefing/CaseBriefing').then((m) => ({ default: m.CaseBriefing }))
);
const InvestigationWorkspace = lazy(() =>
  import('./features/investigation/InvestigationWorkspace').then((m) => ({
    default: m.InvestigationWorkspace,
  }))
);
const SettingsScreen = lazy(() =>
  import('./features/settings/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);
const CreditsScreen = lazy(() =>
  import('./features/credits/CreditsScreen').then((m) => ({ default: m.CreditsScreen }))
);

const LoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-charcoal-950 flex flex-col items-center justify-center text-parchment-200 gap-2">
    <div className="font-serif text-2xl text-brass-400 tracking-widest">THE DETECTIVE FILES</div>
    <div className="font-mono text-xs text-parchment-400">กำลังจัดเตรียมแฟ้มเอกสาร...</div>
  </div>
);

function isArchiveHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.toLowerCase().startsWith('#/archive');
}

export const App: React.FC = () => {
  const { hydrated, screen, hydrate } = useGameStore();
  const [archiveRoute, setArchiveRoute] = useState<boolean>(isArchiveHash);

  useEffect(() => {
    const onHashChange = () => setArchiveRoute(isArchiveHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!archiveRoute) {
      hydrate();
    }
  }, [archiveRoute, hydrate]);

  if (archiveRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <ArchiveReaderApp />
      </Suspense>
    );
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-charcoal-950 flex flex-col items-center justify-center text-parchment-200 gap-3">
        <div className="font-serif text-3xl text-brass-400 tracking-widest">THE DETECTIVE FILES</div>
        <div className="font-mono text-xs text-parchment-400">กำลังเปิดแฟ้มคดีจากหน่วยความจำในเครื่อง...</div>
      </div>
    );
  }

  return (
    <Suspense fallback={<LoadingFallback />}>
      {screen === 'main-menu' && <MainMenu />}
      {screen === 'headquarters' && <Headquarters />}
      {screen === 'case-briefing' && <CaseBriefing />}
      {screen === 'workspace' && <InvestigationWorkspace />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'credits' && <CreditsScreen />}
      <ToastHost />
    </Suspense>
  );
};

export default App;
