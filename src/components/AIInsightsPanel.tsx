import { useMemo } from 'react';
import { useDataStore } from '../store/dataStore';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, BarChart3, Hash, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface Insight {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
}

export default function AIInsightsPanel() {
  const { cleanedData, headers, columnSchemas, isDataLoaded } = useDataStore();

  const insights = useMemo((): Insight[] => {
    if (!isDataLoaded || cleanedData.length === 0) return [];
    
    const result: Insight[] = [];
    result.push({ label: 'Rows', value: String(cleanedData.length), icon: Hash, color: 'var(--accent)' });
    result.push({ label: 'Columns', value: String(headers.length), icon: BarChart3, color: 'var(--accent-glow)' });
    
    // Find numeric columns and compute stats
    columnSchemas.forEach(schema => {
      if (schema.type !== 'number') return;
      
      const vals = cleanedData.map(r => parseFloat(r[schema.index])).filter(v => !isNaN(v));
      if (vals.length === 0) return;
      
      const sorted = [...vals].sort((a, b) => a - b);
      const sum = vals.reduce((a, b) => a + b, 0);
      const mean = sum / vals.length;
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      const median = sorted.length % 2 === 0
        ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
        : sorted[Math.floor(sorted.length / 2)];
      const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
      const stdDev = Math.sqrt(variance);
      
      result.push({ label: `${schema.name} Min`, value: min.toLocaleString(), icon: TrendingDown, color: '#00b4d8' });
      result.push({ label: `${schema.name} Max`, value: max.toLocaleString(), icon: TrendingUp, color: '#ff007f' });
      result.push({ label: `${schema.name} Mean`, value: mean.toFixed(2), icon: ArrowUpDown, color: '#39ff14' });
      result.push({ label: `${schema.name} Median`, value: median.toFixed(2), icon: ArrowUpDown, color: '#845ef7' });
      result.push({ label: `${schema.name} Std Dev`, value: stdDev.toFixed(2), icon: AlertTriangle, color: '#f72585' });
      
      // Outlier detection (values > 2 std devs from mean)
      const outliers = vals.filter(v => Math.abs(v - mean) > 2 * stdDev);
      if (outliers.length > 0) {
        result.push({ label: `${schema.name} Outliers`, value: String(outliers.length), icon: AlertTriangle, color: '#ff6b35' });
      }
      
      // Growth rate (first vs last)
      if (vals.length >= 2) {
        const first = vals[0];
        const last = vals[vals.length - 1];
        if (first !== 0) {
          const growth = ((last - first) / Math.abs(first)) * 100;
          result.push({
            label: `${schema.name} Growth`,
            value: `${growth > 0 ? '+' : ''}${growth.toFixed(1)}%`,
            icon: growth > 0 ? TrendingUp : TrendingDown,
            color: growth > 0 ? '#06d6a0' : '#ef476f',
          });
        }
      }
    });
    
    return result;
  }, [cleanedData, headers, columnSchemas, isDataLoaded]);

  if (!isDataLoaded) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-4">
        <Brain className="w-8 h-8" style={{ color: 'var(--text-muted)' }} />
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>Load data to see AI insights</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
      <div className="flex items-center gap-2 px-3 py-2 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
        <Brain className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>AI Insights</span>
      </div>
      <div className="p-2 space-y-1.5">
        {insights.map((insight, i) => (
          <motion.div
            key={`${insight.label}-${i}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03, duration: 0.3 }}
            className="flex items-center gap-2 px-2.5 py-2 rounded-lg transition-colors"
            style={{ background: 'var(--bg-tertiary)' }}
          >
            <insight.icon className="w-3.5 h-3.5 shrink-0" style={{ color: insight.color }} />
            <span className="text-[10px] flex-1 truncate" style={{ color: 'var(--text-muted)' }}>{insight.label}</span>
            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{insight.value}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
