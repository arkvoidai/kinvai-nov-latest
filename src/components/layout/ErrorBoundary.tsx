import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, Logo, StatusChip, Tile } from '../primitives';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Captured by UI boundary; never expose stack traces to visitors
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh bg-canvas text-ink flex items-center justify-center p-6">
        <Tile
          variant="white"
          radius="xl"
          padding="lg"
          className="w-full max-w-lg flex flex-col items-start gap-5 shadow-[var(--shadow-pop)]"
        >
          <Logo height={22} />
          <StatusChip tone="soon">Unexpected error</StatusChip>
          <h1 className="type-h2 font-semibold text-ink">
            Something interrupted this <span className="font-normal text-ink-2">page.</span>
          </h1>
          <p className="type-body text-ink-2 prose-measure">
            Try reloading this view, or write to{' '}
            <a
              href="mailto:heyarkvoid@gmail.com"
              className="text-accent-deep underline underline-offset-4 hover:text-ink transition-colors"
            >
              heyarkvoid@gmail.com
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="primary"
              onClick={this.handleRetry}
              icon={<RefreshCw size={17} strokeWidth={1.75} aria-hidden="true" />}
            >
              Try again
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                this.setState({ hasError: false });
                if (typeof window !== 'undefined') {
                  window.location.assign('/');
                }
              }}
            >
              Go home
            </Button>
          </div>
        </Tile>
      </div>
    );
  }
}
