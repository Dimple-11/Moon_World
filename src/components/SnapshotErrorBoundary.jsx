/**
 * SnapshotErrorBoundary
 * Tiny local error boundary for the lazy Snapshot folder showcase.
 * If the lazy chunk fails to load (or the showcase throws), the section
 * falls back to the existing card grid so it is never empty.
 */
import React, { Component } from 'react';

export default class SnapshotErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // eslint-disable-next-line no-console
    console.warn('[SnapshotErrorBoundary] falling back to card grid', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.Fallback ? this.props.Fallback : null;
    }
    return this.props.children;
  }
}
