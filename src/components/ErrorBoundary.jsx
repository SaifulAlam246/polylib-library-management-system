/**
 * PolyLib - React Error Boundary Component
 */

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PolyLib UI Error caught by boundary:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-base-200 flex items-center justify-center p-6">
          <div className="card w-full max-w-lg bg-base-100 shadow-xl">
            <div className="card-body text-center">
              <div className="mx-auto w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mb-2">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="card-title text-2xl font-bold justify-center">Something went wrong</h2>
              <p className="text-base-content/70 text-sm mt-2">
                An unforeseen rendering error occurred in PolyLib. Please reload the application or return home.
              </p>
              {this.state.error && (
                <div className="mockup-code text-left text-xs my-4 bg-base-300 text-error p-3 max-h-32 overflow-auto">
                  <code>{this.state.error.toString()}</code>
                </div>
              )}
              <div className="card-actions justify-center mt-4">
                <button onClick={this.handleReload} className="btn btn-primary gap-2">
                  <RefreshCw className="w-4 h-4" /> Reload Application
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
