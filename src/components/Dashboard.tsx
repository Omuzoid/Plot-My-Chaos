import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCanvasStore } from '../store/canvasStore';
import { useDataStore } from '../store/dataStore';
import { useChartRecommender } from '../hooks/useChartRecommender';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import Spreadsheet from './Spreadsheet';
import AIInsightsPanel from './AIInsightsPanel';
import ChartRenderer from './charts/ChartRenderer';
import DataImportModal from './DataImportModal';
import ExportModal from './ExportModal';
import { Upload, Download, Maximize2, Play, Wand2 } from 'lucide-react';

export default function Dashboard() {
  const appPhase = useCanvasStore(s => s.appPhase);
  const animationProfile = useCanvasStore(s => s.animationProfile);
  const setAnimationProfile = useCanvasStore(s => s.setAnimationProfile);
  const isDataLoaded = useDataStore(s => s.isDataLoaded);
  const [showImport, setShowImport] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(280);
  const chartRef = useRef<SVGSVGElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const [mainDims, setMainDims] = useState({ w: 600, h: 400 });

  // Activate chart recommender
  useChartRecommender();

  // Track main area dimensions
  useEffect(() => {
    if (!mainRef.current) return;
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setMainDims({ w: width, h: height });
    });
    obs.observe(mainRef.current);
    return () => obs.disconnect();
  }, []);

  if (appPhase !== 'dashboard') return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-20 flex flex-col"
      style={{ background: 'var(--bg-primary)' }}
    >
      {/* Top Bar */}
      <TopBar />

      {/* Main Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Center: Chart Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Chart viewport */}
          <div ref={mainRef} className="flex-1 relative overflow-hidden">
            {/* Grid background */}
            <div className="absolute inset-0 grid-dots" />

            {isDataLoaded ? (
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div
                  className="relative rounded-2xl p-4 shadow-lg"
                  style={{
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    backdropFilter: 'blur(16px)',
                  }}
                >
                  <ChartRenderer
                    svgRef={chartRef}
                    width={Math.max(400, mainDims.w - 80)}
                    height={Math.max(300, mainDims.h - 80)}
                  />
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="text-6xl">📊</div>
                  <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>No Data Loaded</h3>
                  <p className="text-sm max-w-sm" style={{ color: 'var(--text-muted)' }}>
                    Upload a CSV/JSON file, paste data from your clipboard, or try a sample dataset.
                  </p>
                  <button
                    onClick={() => setShowImport(true)}
                    className="px-6 py-3 rounded-xl text-sm font-medium transition-all hover:scale-105"
                    style={{ background: 'var(--accent)', color: 'var(--bg-primary)' }}
                  >
                    <span className="flex items-center gap-2">
                      <Upload className="w-4 h-4" /> Import Data
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Floating toolbar */}
            {isDataLoaded && (
              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1.5 rounded-xl"
                style={{
                  background: 'var(--glass-bg)',
                  border: '1px solid var(--glass-border)',
                  backdropFilter: 'blur(16px)',
                }}
              >
                <button onClick={() => setShowImport(true)} className="p-2 rounded-lg hover:scale-110 transition-all" style={{ color: 'var(--text-secondary)' }} title="Import">
                  <Upload className="w-4 h-4" />
                </button>
                <button onClick={() => setShowExport(true)} className="p-2 rounded-lg hover:scale-110 transition-all" style={{ color: 'var(--text-secondary)' }} title="Export">
                  <Download className="w-4 h-4" />
                </button>
                <div className="w-px h-5" style={{ background: 'var(--border)' }} />
                {(['professional', 'chalkDraw', 'liquidReveal'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setAnimationProfile(p)}
                    className="px-2 py-1 rounded-md text-[10px] font-medium transition-all"
                    style={{
                      background: animationProfile === p ? 'var(--accent)' : 'transparent',
                      color: animationProfile === p ? 'var(--bg-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {p === 'professional' ? '⚡' : p === 'chalkDraw' ? '✏️' : '💧'} {p.replace(/([A-Z])/g, ' $1').trim()}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom: Spreadsheet */}
          <div
            className="shrink-0 border-t"
            style={{ height: bottomPanelHeight, borderColor: 'var(--border)' }}
          >
            <Spreadsheet />
          </div>
        </div>

        {/* Right: AI Insights */}
        <aside
          className="w-64 border-l shrink-0 overflow-hidden"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <AIInsightsPanel />
        </aside>
      </div>

      {/* Modals */}
      <DataImportModal isOpen={showImport} onClose={() => setShowImport(false)} />
      <ExportModal isOpen={showExport} onClose={() => setShowExport(false)} chartSvgRef={chartRef} />
    </motion.div>
  );
}
