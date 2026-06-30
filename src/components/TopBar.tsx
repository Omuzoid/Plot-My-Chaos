import { Search, Sparkles, Moon, Sun, User, Menu } from 'lucide-react';
import { useThemeStore, type ThemeName } from '../store/themeStore';
import { useDataStore } from '../store/dataStore';
import { useCanvasStore } from '../store/canvasStore';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const THEME_LIST: { name: ThemeName; label: string; emoji: string }[] = [
  { name: 'apple', label: 'Apple', emoji: '🍎' },
  { name: 'blackboard', label: 'Blackboard', emoji: '📝' },
  { name: 'cyberpunk', label: 'Cyberpunk', emoji: '🌃' },
  { name: 'manga', label: 'Manga', emoji: '📖' },
  { name: 'darkAcademia', label: 'Dark Academia', emoji: '📜' },
  { name: 'paper', label: 'Paper', emoji: '📄' },
  { name: 'neon', label: 'Neon', emoji: '💚' },
  { name: 'ocean', label: 'Ocean', emoji: '🌊' },
  { name: 'aurora', label: 'Aurora', emoji: '🌌' },
  { name: 'minimal', label: 'Minimal', emoji: '⬜' },
];

export default function TopBar() {
  const { activeTheme, setTheme } = useThemeStore();
  const fileName = useDataStore(s => s.fileName);
  const isDataLoaded = useDataStore(s => s.isDataLoaded);
  const setAppPhase = useCanvasStore(s => s.setAppPhase);
  const [showThemes, setShowThemes] = useState(false);
  const themeRef = useRef<HTMLDivElement>(null);

  return (
    <header
      className="h-14 flex items-center justify-between px-4 gap-4 border-b shrink-0"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setAppPhase('hero')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent)' }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--bg-primary)' }} />
          </div>
          <span className="text-sm font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
            PLOT MY CHAOS
          </span>
        </button>
        {isDataLoaded && (
          <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
            {fileName}
          </span>
        )}
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-md">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
        >
          <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
          <input
            placeholder="Search charts, data, settings..."
            className="bg-transparent border-none outline-none text-xs w-full"
            style={{ color: 'var(--text-primary)' }}
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>⌘K</kbd>
        </div>
      </div>

      {/* Right: Theme + Profile */}
      <div className="flex items-center gap-2">
        {/* AI Capsule */}
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:scale-105"
          style={{
            background: 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
            color: 'var(--accent)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <Sparkles className="w-3 h-3" />
          AI Assistant
        </button>

        {/* Theme Switcher */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => setShowThemes(!showThemes)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
            style={{ background: 'var(--bg-tertiary)' }}
          >
            <Moon className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
          </button>

          <AnimatePresence>
            {showThemes && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-10 w-48 py-1 rounded-xl shadow-xl z-50"
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {THEME_LIST.map(t => (
                  <button
                    key={t.name}
                    onClick={() => { setTheme(t.name); setShowThemes(false); }}
                    className="w-full px-3 py-2 text-left text-xs flex items-center gap-2 transition-colors"
                    style={{
                      background: activeTheme === t.name ? 'var(--bg-tertiary)' : 'transparent',
                      color: activeTheme === t.name ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    <span>{t.emoji}</span>
                    <span className="font-medium">{t.label}</span>
                    {activeTheme === t.name && <span className="ml-auto text-[10px]">✓</span>}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'var(--accent)' }}
        >
          <User className="w-4 h-4" style={{ color: 'var(--bg-primary)' }} />
        </div>
      </div>
    </header>
  );
}
