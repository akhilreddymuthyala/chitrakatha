import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HomePage } from '@/pages/HomePage';

const ArtFormPage = lazy(() =>
  import('@/pages/ArtFormPage').then((m) => ({ default: m.ArtFormPage }))
);
const ArtworkPage = lazy(() =>
  import('@/pages/ArtworkPage').then((m) => ({ default: m.ArtworkPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
}

function ErrorBoundaryProbe() {
  if (typeof window !== 'undefined') {
    let shouldThrow = false;
    try {
      shouldThrow = window.sessionStorage.getItem('ck:test-error-boundary') === '1';
    } catch {
      // Ignore storage access errors
    }
    if (shouldThrow) {
      throw new Error('Simulated render failure for ErrorBoundary test');
    }
  }
  return null;
}

const RouteFallback = () => (
  <div
    className="min-h-screen bg-parchment text-charcoal flex items-center justify-center"
    aria-live="polite"
  >
    <p className="ck-meta text-warm-brown">Entering Exhibition Room…</p>
  </div>
);

export function App() {
  return (
    <ErrorBoundary>
      <ErrorBoundaryProbe />
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/art-forms/:slug" element={<ArtFormPage />} />
            <Route path="/artworks/:slug" element={<ArtworkPage />} />
            <Route path="/artists" element={<Navigate to="/" replace />} />
            <Route path="/artists/*" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
