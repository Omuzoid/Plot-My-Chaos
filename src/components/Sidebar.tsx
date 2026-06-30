import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDataStore, type ChartType } from '../store/dataStore';
import {
  BarChart3, PieChart, LineChart, TrendingUp, ScatterChart,
  Grid3x3, Layers, Radar, Circle, ArrowDownUp,
  Flame, BoxSelect, Map, BarChart2, Activity,
  GitBranch, Filter, Rows3, LayoutGrid, Hexagon, Triangle,
} from 'lucide-react';

interface ChartOption {
  type: ChartType;
  label: string;
  icon: React.ElementType;
  category: string;
}

const CHART_OPTIONS: ChartOption[] = [
  // Basic
  { type: 'bar', label: 'Bar', icon: BarChart3, category: 'Basic' },
  { type: 'horizontalBar', label: 'H-Bar', icon: BarChart2, category: 'Basic' },
  { type: 'stackedBar', label: 'Stacked', icon: Rows3, category: 'Basic' },
  { type: 'line', label: 'Line', icon: LineChart, category: 'Basic' },
  { type: 'area', label: 'Area', icon: TrendingUp, category: 'Basic' },
  { type: 'pie', label: 'Pie', icon: PieChart, category: 'Basic' },
  { type: 'donut', label: 'Donut', icon: Circle, category: 'Basic' },
  // Statistical
  { type: 'scatter', label: 'Scatter', icon: ScatterChart, category: 'Statistical' },
  { type: 'bubble', label: 'Bubble', icon: Hexagon, category: 'Statistical' },
  { type: 'histogram', label: 'Histogram', icon: BarChart3, category: 'Statistical' },
  { type: 'boxPlot', label: 'Box Plot', icon: BoxSelect, category: 'Statistical' },
  // Distribution
  { type: 'heatmap', label: 'Heatmap', icon: Grid3x3, category: 'Distribution' },
  { type: 'treemap', label: 'Treemap', icon: LayoutGrid, category: 'Distribution' },
  { type: 'sunburst', label: 'Sunburst', icon: Flame, category: 'Distribution' },
  // Advanced
  { type: 'radar', label: 'Radar', icon: Radar, category: 'Advanced' },
  { type: 'polar', label: 'Polar', icon: Triangle, category: 'Advanced' },
  { type: 'sankey', label: 'Sankey', icon: GitBranch, category: 'Advanced' },
  { type: 'funnel', label: 'Funnel', icon: Filter, category: 'Advanced' },
  { type: 'waterfall', label: 'Waterfall', icon: ArrowDownUp, category: 'Advanced' },
  { type: 'stackedArea', label: 'Stk Area', icon: Layers, category: 'Advanced' },
  { type: 'choropleth', label: 'Map', icon: Map, category: 'Advanced' },
];

export default function Sidebar() {
  const activeChartType = useDataStore(s => s.activeChartType);
  const setActiveChartType = useDataStore(s => s.setActiveChartType);
  const recommendedChartTypes = useDataStore(s => s.recommendedChartTypes);
  const [hoveredType, setHoveredType] = useState<string | null>(null);

  const categories = [...new Set(CHART_OPTIONS.map(c => c.category))];

  return (
    <aside
      className="w-16 flex flex-col items-center py-3 gap-1 border-r overflow-y-auto shrink-0"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border)',
        scrollbarWidth: 'none',
      }}
    >
      {categories.map(cat => (
        <div key={cat} className="w-full">
          <div
            className="text-[8px] uppercase tracking-widest text-center mb-1 mt-2"
            style={{ color: 'var(--text-muted)' }}
          >
            {cat}
          </div>
          {CHART_OPTIONS.filter(c => c.category === cat).map(chart => {
            const isActive = activeChartType === chart.type;
            const isRecommended = recommendedChartTypes.includes(chart.type);
            return (
              <motion.button
                key={chart.type}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveChartType(chart.type)}
                onMouseEnter={() => setHoveredType(chart.type)}
                onMouseLeave={() => setHoveredType(null)}
                className="relative w-12 h-10 mx-auto flex flex-col items-center justify-center rounded-lg transition-all mb-0.5"
                style={{
                  background: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'var(--bg-primary)' : 'var(--text-muted)',
                }}
              >
                <chart.icon className="w-4 h-4" />
                <span className="text-[7px] mt-0.5 leading-none">{chart.label}</span>
                {isRecommended && !isActive && (
                  <div
                    className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full"
                    style={{ background: 'var(--accent)' }}
                  />
                )}
                {/* Tooltip */}
                {hoveredType === chart.type && (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute left-full ml-2 px-2 py-1 rounded-md text-[10px] font-medium whitespace-nowrap z-50"
                    style={{
                      background: 'var(--bg-tertiary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {chart.label} Chart
                    {isRecommended && <span style={{ color: 'var(--accent)' }}> ★</span>}
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
