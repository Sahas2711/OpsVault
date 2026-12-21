import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // Keep the detail in the console for debugging; never render stack traces.
    if (typeof console !== 'undefined') {
      // eslint-disable-next-line no-console
      console.error('OpsVault UI error boundary caught an error', error);
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="page-shell">
          <div className="error-state" role="alert">
            <h2>Something went wrong in the interface</h2>
            <p>Reload the page to continue. If the problem repeats, report it with the time of failure.</p>
            <button type="button" className="button" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
