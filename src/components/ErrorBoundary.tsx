import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep production diagnostics concise without exposing sensitive state
    if (import.meta.env.DEV) {
      console.error('Brand Studio runtime error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAF9] text-[#141414] flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-lg bg-white border border-[#E4E4E7] p-8 sm:p-10 text-center space-y-5">
            <p className="inline-block px-3 py-1 bg-[#ECF3F0] border border-[#0F3D2E]/20 text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
              Brand Studio · Recovery
            </p>
            <h1 className="font-serif text-[32px] leading-tight text-[#141414]">
              Something Interrupted Your Session.
            </h1>
            <p className="text-[14px] text-[#52525B] leading-relaxed">
              Your shopping bag and saved wishlist remain safely stored on this
              device. Reload to return smoothly to Brand Studio.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Return to Brand Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
