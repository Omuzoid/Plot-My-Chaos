import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCanvasStore } from '../store/canvasStore';
import { useThemeStore } from '../store/themeStore';
import { Sparkles, ChevronDown, BarChart3, PieChart, TrendingUp, Layers } from 'lucide-react';
import gsap from 'gsap';

const ROTATING_WORDS = ['Your Data', 'Your Chaos', 'Your Story'];
const MICRO_TEXT = ['Paste.', 'Upload.', 'Visualize.', 'Share.'];

const textVariants = {
  enter: {
    y: 40,
    opacity: 0,
    filter: 'blur(8px)',
  },
  center: {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    y: -40,
    opacity: 0,
    filter: 'blur(8px)',
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const features = [
  { icon: BarChart3, label: '20+ Chart Types', delay: 0.2 },
  { icon: PieChart, label: 'AI-Powered Insights', delay: 0.3 },
  { icon: TrendingUp, label: 'Real-time Analysis', delay: 0.4 },
  { icon: Layers, label: 'Infinite Canvas', delay: 0.5 },
];

export default function HeroOverlay() {
  const [wordIndex, setWordIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const setAppPhase = useCanvasStore(s => s.setAppPhase);
  const appPhase = useCanvasStore(s => s.appPhase);

  // Cycle words every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex(prev => (prev + 1) % ROTATING_WORDS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Scroll indicator animation
  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.scroll-indicator', {
        y: 10,
        opacity: 0.5,
        duration: 1.2,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleStartPlotting = () => {
    setAppPhase('transitioning');
    // Animate transition
    gsap.to('.hero-content', {
      opacity: 0,
      y: -60,
      duration: 0.8,
      ease: 'power3.inOut',
      onComplete: () => {
        setAppPhase('dashboard');
      },
    });
  };

  if (appPhase === 'dashboard') return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-10 flex items-center justify-center"
      style={{ pointerEvents: 'none' }}
    >
      <div className="hero-content w-full max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Column - Typography */}
        <div className="space-y-8">
          {/* Logo / Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--accent)', boxShadow: '0 0 20px var(--accent-glow)' }}
            >
              <Sparkles className="w-5 h-5" style={{ color: 'var(--bg-primary)' }} />
            </div>
            <span
              className="text-sm font-semibold tracking-[0.2em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Plot My Chaos
            </span>
          </motion.div>

          {/* Rotating headline */}
          <div className="h-[120px] md:h-[160px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.h1
                key={wordIndex}
                variants={textVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight"
                style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {ROTATING_WORDS[wordIndex]}
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-lg md:text-xl max-w-md"
            style={{ color: 'var(--text-secondary)' }}
          >
            Transform chaotic data into stunning, animated 3D visualizations.
            No setup required.
          </motion.p>

          {/* Micro text loop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex gap-4"
          >
            {MICRO_TEXT.map((text, i) => (
              <motion.span
                key={text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1, duration: 0.5 }}
                className="text-sm font-mono tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {text}
              </motion.span>
            ))}
          </motion.div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            style={{ pointerEvents: 'auto' }}
          >
            <button
              onClick={handleStartPlotting}
              className="group relative px-8 py-4 rounded-2xl text-base font-semibold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
              style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-primary)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Start Plotting
              </span>
              {/* Glow effect on hover */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at center, var(--accent-glow), transparent 70%)`,
                  opacity: 0,
                  filter: 'blur(20px)',
                  zIndex: -1,
                }}
              />
            </button>
          </motion.div>
        </div>

        {/* Right Column - Feature Badges */}
        <div className="hidden lg:flex flex-col gap-4 items-end">
          {features.map((feature, i) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: feature.delay + 0.6, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 px-5 py-3 rounded-xl"
              style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                pointerEvents: 'auto',
              }}
            >
              <feature.icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                {feature.label}
              </span>
            </motion.div>
          ))}

          {/* Stats badges */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.4, duration: 0.6 }}
            className="mt-4 px-5 py-3 rounded-xl"
            style={{
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              backdropFilter: 'blur(12px)',
              pointerEvents: 'auto',
            }}
          >
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--accent)' }}>10</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Themes</div>
              </div>
              <div className="w-px h-8" style={{ background: 'var(--border)' }} />
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--accent)' }}>∞</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Canvas</div>
              </div>
              <div className="w-px h-8" style={{ background: 'var(--border)' }} />
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--accent)' }}>60</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>FPS</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="scroll-indicator absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ pointerEvents: 'auto', cursor: 'pointer' }}
        onClick={handleStartPlotting}
      >
        <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
          Scroll to explore
        </span>
        <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
      </div>
    </div>
  );
}
