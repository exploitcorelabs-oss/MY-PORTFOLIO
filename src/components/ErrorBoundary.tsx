import { Component, type ErrorInfo, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to render', error, info.componentStack);
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="shell flex min-h-[70svh] flex-col justify-center py-32">
        <h1 className="text-title">This page did not load properly.</h1>
        <p className="mt-5 max-w-md text-mute">
          Reloading usually fixes it, especially if the site was updated while you were here.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-12 rounded-md bg-accent px-6 font-semibold text-ink"
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
