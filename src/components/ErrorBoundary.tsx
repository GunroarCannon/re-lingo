import { Component, type ReactNode } from 'react';
import { RotateCcw } from './Icon';

/** If any screen throws, show a calm message instead of a blank page. Progress lives in storage, so a reload is safe. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('Re:Lingo hit an error', error);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="screen crash" role="alert">
        <h2>Something went wrong on this screen.</h2>
        <p className="hint">Your progress is saved. Reloading usually fixes it.</p>
        <button className="btn btn-big" onClick={() => location.reload()}>
          <RotateCcw size={18} /> Reload
        </button>
        <details className="hint">
          <summary>Details</summary>
          <code>{String(this.state.error?.message ?? this.state.error)}</code>
        </details>
      </div>
    );
  }
}
