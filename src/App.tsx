import { useEffect, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';
import { PublicPortfolio } from './components/PublicPortfolio';
import { ToastContainer } from './components/ToastContainer';
import { AdminDashboard } from './components/AdminDashboard';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';

function AppShell() {
  const { loadingPublic, publicData, adminData, previewMode, setPreviewMode, isAdmin } =
    usePortfolio();
  const [route, setRoute] = useState<'public' | 'admin'>(() =>
    window.location.hash === '#/admin' ? 'admin' : 'public'
  );
  const [initialBootDone, setInitialBootDone] = useState(false);

  useEffect(() => {
    if (!loadingPublic) {
      const t = window.setTimeout(() => setInitialBootDone(true), 220);
      return () => window.clearTimeout(t);
    }
  }, [loadingPublic]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#/admin') {
        setRoute('admin');
      } else {
        setRoute('public');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (target: 'public' | 'admin') => {
    setRoute(target);
    window.location.hash = target === 'admin' ? '#/admin' : '';
    window.scrollTo({ top: 0 });
  };

  const activeCustomization =
    previewMode && isAdmin && adminData
      ? adminData.draftConfig.customization
      : publicData.config.customization;

  return (
    <>
      <LoadingScreen visible={!initialBootDone && route === 'public'} />
      <CustomCursor
        enabled={
          route === 'public' && Boolean(activeCustomization.customCursorEnabled)
        }
      />

      {route === 'admin' ? (
        <AdminDashboard
          onBackToSite={() => {
            setPreviewMode(false);
            navigateTo('public');
          }}
          onPreviewSite={() => {
            setPreviewMode(true);
            navigateTo('public');
          }}
        />
      ) : (
        <PublicPortfolio onOpenAdmin={() => navigateTo('admin')} />
      )}

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <AppShell />
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
