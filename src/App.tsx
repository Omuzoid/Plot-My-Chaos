import { useEffect, Component, type ReactNode } from 'react';
import Scene from './canvas/Scene';
import HeroOverlay from './components/HeroOverlay';
import Dashboard from './components/Dashboard';
import { useThemeStore } from './store/themeStore';
import { AnimatePresence } from 'framer-motion';

// Error boundary to catch WebGL/R3F crashes gracefully
class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { hasError: boolean; error?: Error }> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

export default function App() {
  const { activeTheme, setTheme } = useThemeStore();

  // Initialize theme on mount
  useEffect(() => {
    setTheme(activeTheme);
  }, []);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden app-root-container"
      data-theme={activeTheme}
    >
      {/* WebGL Background - always visible, wrapped in error boundary */}
      <ErrorBoundary>
        <Scene />
      </ErrorBoundary>
      
      {/* UI Layers */}
      <AnimatePresence mode="wait">
        <HeroOverlay key="hero" />
        <Dashboard key="dashboard" />
      </AnimatePresence>
    </div>
  );
}
