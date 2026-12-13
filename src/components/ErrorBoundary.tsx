import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level React error boundary preventing blank screens on unexpected runtime errors.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    try {
      window.sessionStorage.removeItem('ck:test-error-boundary');
    } catch {
      // Ignore storage access errors
    }
    if (import.meta.env.DEV) {
      console.error('[Chitrakatha ErrorBoundary]', error, info.componentStack);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-paper text-ink flex items-center justify-center px-6 py-16">
          <div className="ck-stock-framed max-w-lg w-full p-8 sm:p-10 space-y-5 text-center">
            <h1 className="font-display text-3xl font-light text-ink">
              This exhibition room paused unexpectedly.
            </h1>
            <p className="ck-body text-base text-ink-2">
              Please reload the page or return to the main gallery to continue exploring.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="ck-btn min-h-[44px] bg-ink text-paper hover:bg-ink/90"
              >
                Reload page
              </button>
              <a
                href="/"
                onClick={() => this.setState({ hasError: false })}
                className="ck-btn min-h-[44px]"
              >
                Return to Home
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
