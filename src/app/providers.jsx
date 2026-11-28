'use client';

import { Suspense, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';

// Shows the error on screen instead of a blank white page
import React from 'react';
class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, fontFamily: 'sans-serif' }}>
        <h2>Something went wrong</h2>
        <pre style={{ whiteSpace: 'pre-wrap', color: '#b91c1c' }}>{String(this.state.error?.stack || this.state.error)}</pre>
        <button onClick={() => { localStorage.clear(); location.href = '/login'; }}>Clear session and go to login</button>
      </div>
    );
  }
}

export default function Providers({ children }) {
  useEffect(() => {
    // iOS Safari ignores user-scalable=no, so block pinch gestures explicitly
    const stop = (e) => e.preventDefault();
    const multi = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); };
    document.addEventListener('gesturestart', stop);
    document.addEventListener('gesturechange', stop);
    document.addEventListener('touchmove', multi, { passive: false });
    return () => { document.removeEventListener('gesturestart', stop); document.removeEventListener('gesturechange', stop); document.removeEventListener('touchmove', multi); };
  }, []);
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Suspense fallback={null}>{children}</Suspense>
        <Toaster position="top-right" toastOptions={{ style: { borderRadius: '14px', fontSize: '14px', fontWeight: 600, color: '#1e2347' } }} />
      </AuthProvider>
    </ErrorBoundary>
  );
}
