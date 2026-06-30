import { useMemo, useRef, useEffect } from 'react';
import { useDataStore, type ChartType } from '../../store/dataStore';
import { useThemeStore } from '../../store/themeStore';
import { useCanvasStore } from '../../store/canvasStore';
import gsap from 'gsap';

const CHART_COLORS = [
  '#ff007f', '#00f0ff', '#39ff14', '#ff6b35', '#845ef7',
  '#00b4d8', '#f72585', '#4cc9f0', '#7209b7', '#3a86ff',
  '#fb5607', '#06d6a0', '#ffd166', '#ef476f', '#118ab2',
];

function getNumericData(data: string[][], headers: string[]): { labels: string[]; values: number[][]; numericHeaders: string[] } {
  if (data.length === 0 || headers.length === 0) return { labels: [], values: [], numericHeaders: [] };
  
  const numericCols: number[] = [];
  const labelCol = headers.findIndex((_, i) => {
    const sample = data.slice(0, 10).map(r => r[i]);
    return sample.some(v => isNaN(Number(v.replace(/,/g, ''))));
  });
  
  headers.forEach((_, i) => {
    if (i === labelCol) return;
    const sample = data.slice(0, 10).map(r => r[i]);
    if (sample.filter(v => !isNaN(Number(v.replace(/,/g, '')))).length > sample.length * 0.5) {
      numericCols.push(i);
    }
  });
  
  if (numericCols.length === 0 && labelCol >= 0) {
    const counts = new Map<string, number>();
    data.forEach(row => {
      const key = row[labelCol] || 'Unknown';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return {
      labels: Array.from(counts.keys()),
      values: [Array.from(counts.values())],
      numericHeaders: ['Count'],
    };
  }
  
  const labels = labelCol >= 0
    ? data.map(r => r[labelCol] || '')
    : data.map((_, i) => String(i + 1));
  const values = numericCols.map(col => data.map(r => Number(r[col]?.replace(/,/g, '')) || 0));
  const numericHeaders = numericCols.map(i => headers[i]);
  
  return { labels, values, numericHeaders };
}

interface ChartProps {
  width?: number;
  height?: number;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

export default function ChartRenderer({ width = 600, height = 400, svgRef }: ChartProps) {
  const localSvgRef = useRef<SVGSVGElement>(null);
  const activeSvgRef = svgRef || localSvgRef;
  const { cleanedData, headers, activeChartType } = useDataStore();
  const colors = useThemeStore(s => s.colors);
  const animationProfile = useCanvasStore(s => s.animationProfile);
  
  const { labels, values, numericHeaders } = useMemo(() => getNumericData(cleanedData, headers), [cleanedData, headers]);
  
  const pad = { top: 40, right: 30, bottom: 60, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  useEffect(() => {
    if (!activeSvgRef.current) return;
    const elements = activeSvgRef.current.querySelectorAll('.chart-element');
    if (elements.length === 0) return;
    
    if (animationProfile === 'professional') {
      gsap.fromTo(elements, 
        { scaleY: 0, transformOrigin: 'bottom center', opacity: 0 }, 
        { scaleY: 1, opacity: 1, duration: 0.8, stagger: 0.02, ease: 'elastic.out(1, 0.6)' }
      );
    } else if (animationProfile === 'chalkDraw') {
      gsap.fromTo(elements, 
        { opacity: 0, strokeDasharray: '1000', strokeDashoffset: '1000' }, 
        { opacity: 1, strokeDashoffset: 0, duration: 1.2, stagger: 0.03, ease: 'power2.out' }
      );
    } else {
      gsap.fromTo(elements, 
        { opacity: 0, y: 15 }, 
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.02, ease: 'power3.out' }
      );
    }
  }, [activeChartType, cleanedData, animationProfile]);

  if (values.length === 0 || labels.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ width, height, color: 'var(--text-muted)' }}>
        <p className="text-sm">No data to visualize</p>
      </div>
    );
  }

  const allValues = values.flat();
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues, 0);
  const range = maxVal - Math.min(minVal, 0);

  const renderChart = (): JSX.Element => {
    switch (activeChartType) {
      case 'bar': {
        const barCount = labels.length;
        const barW = Math.max(4, (plotW / barCount) * 0.7);
        const gap = (plotW / barCount) * 0.3;
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {labels.map((label, i) => {
              const val = values[0]?.[i] || 0;
              const barH = (val / range) * plotH;
              const x = i * (barW + gap) + gap / 2;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={i}>
                  <rect className="chart-element" x={x} y={plotH - barH} width={barW} height={barH} rx={4} fill={color} opacity={0.85} />
                  <text x={x + barW / 2} y={plotH + 14} textAnchor="middle" fontSize={9} fill="var(--text-muted)" transform={`rotate(-30,${x + barW / 2},${plotH + 14})`}>{label.slice(0, 8)}</text>
                </g>
              );
            })}
            {Array.from({ length: 5 }).map((_, i) => {
              const val = (range * (4 - i) / 4).toFixed(0);
              return <text key={i} x={-8} y={(i / 4) * plotH + 4} textAnchor="end" fontSize={9} fill="var(--text-muted)">{val}</text>;
            })}
          </g>
        );
      }
      
      case 'horizontalBar': {
        const barCount = labels.length;
        const barH = Math.max(4, (plotH / barCount) * 0.7);
        const gap = (plotH / barCount) * 0.3;
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const x = (i / 4) * plotW;
              return <line key={i} x1={x} y1={0} x2={x} y2={plotH} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {labels.map((label, i) => {
              const val = values[0]?.[i] || 0;
              const barWVal = (val / range) * plotW;
              const y = i * (barH + gap) + gap / 2;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={i}>
                  <rect className="chart-element" x={0} y={y} width={barWVal} height={barH} rx={4} fill={color} opacity={0.85} />
                  <text x={-8} y={y + barH / 2 + 4} textAnchor="end" fontSize={9} fill="var(--text-muted)">{label.slice(0, 8)}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'stackedBar': {
        const barCount = labels.length;
        const barW = Math.max(4, (plotW / barCount) * 0.7);
        const gap = (plotW / barCount) * 0.3;
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {labels.map((label, i) => {
              let accumulatedY = 0;
              const totalColVal = values.reduce((sum, series) => sum + (series[i] || 0), 0) || 1;
              const x = i * (barW + gap) + gap / 2;
              return (
                <g key={i}>
                  {values.map((series, si) => {
                    const val = series[i] || 0;
                    const barH = (val / totalColVal) * plotH * 0.8;
                    const y = plotH - accumulatedY - barH;
                    accumulatedY += barH;
                    const color = CHART_COLORS[(si + i) % CHART_COLORS.length];
                    return (
                      <rect key={si} className="chart-element" x={x} y={y} width={barW} height={barH} fill={color} opacity={0.85} />
                    );
                  })}
                  <text x={x + barW / 2} y={plotH + 14} textAnchor="middle" fontSize={9} fill="var(--text-muted)" transform={`rotate(-30,${x + barW / 2},${plotH + 14})`}>{label.slice(0, 8)}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'histogram': {
        const barCount = labels.length;
        const barW = plotW / barCount;
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {labels.map((label, i) => {
              const val = values[0]?.[i] || 0;
              const barH = (val / range) * plotH;
              const x = i * barW;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={i}>
                  <rect className="chart-element" x={x} y={plotH - barH} width={barW} fill={color} opacity={0.8} stroke="var(--bg-primary)" strokeWidth={0.5} height={barH} />
                  <text x={x + barW / 2} y={plotH + 14} textAnchor="middle" fontSize={8} fill="var(--text-muted)" transform={`rotate(-30,${x + barW / 2},${plotH + 14})`}>{label.slice(0, 6)}</text>
                </g>
              );
            })}
          </g>
        );
      }
      
      case 'line': {
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {values.map((series, si) => {
              const points = series.map((v, i) => {
                const x = labels.length > 1 ? (i / (labels.length - 1)) * plotW : plotW / 2;
                const y = plotH - ((v - Math.min(minVal, 0)) / range) * plotH;
                return `${x},${y}`;
              });
              const pathD = `M${points.join(' L')}`;
              const color = CHART_COLORS[si % CHART_COLORS.length];
              return (
                <g key={si}>
                  <path className="chart-element animate-draw" d={pathD} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  {series.map((v, i) => {
                    const x = labels.length > 1 ? (i / (labels.length - 1)) * plotW : plotW / 2;
                    const y = plotH - ((v - Math.min(minVal, 0)) / range) * plotH;
                    return <circle key={i} className="chart-element" cx={x} cy={y} r={4} fill={color} stroke="var(--bg-primary)" strokeWidth={1} />;
                  })}
                </g>
              );
            })}
          </g>
        );
      }

      case 'area': {
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {values.map((series, si) => {
              const points = series.map((v, i) => {
                const x = labels.length > 1 ? (i / (labels.length - 1)) * plotW : plotW / 2;
                const y = plotH - ((v - Math.min(minVal, 0)) / range) * plotH;
                return `${x},${y}`;
              });
              const pathD = `M${points.join(' L')}`;
              const areaD = `${pathD} L${plotW},${plotH} L0,${plotH} Z`;
              const color = CHART_COLORS[si % CHART_COLORS.length];
              return (
                <g key={si}>
                  <path className="chart-element" d={areaD} fill={color} opacity={0.2} />
                  <path className="chart-element" d={pathD} fill="none" stroke={color} strokeWidth={2.5} />
                </g>
              );
            })}
          </g>
        );
      }

      case 'stackedArea': {
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {values.map((_, si) => {
              const points = labels.map((_, i) => {
                const x = labels.length > 1 ? (i / (labels.length - 1)) * plotW : plotW / 2;
                let stackedVal = 0;
                for (let j = 0; j <= si; j++) {
                  stackedVal += values[j]?.[i] || 0;
                }
                const totalMax = values.reduce((sum, s) => sum + Math.max(...s), 0) || 1;
                const y = plotH - (stackedVal / totalMax) * plotH;
                return { x, y };
              });
              const pathD = `M${points.map(p => `${p.x},${p.y}`).join(' L')}`;
              
              const prevPoints = si === 0 
                ? [{ x: plotW, y: plotH }, { x: 0, y: plotH }]
                : labels.map((_, i) => {
                    const x = labels.length > 1 ? ((labels.length - 1 - i) / (labels.length - 1)) * plotW : plotW / 2;
                    let stackedVal = 0;
                    for (let j = 0; j < si; j++) {
                      stackedVal += values[j]?.[labels.length - 1 - i] || 0;
                    }
                    const totalMax = values.reduce((sum, s) => sum + Math.max(...s), 0) || 1;
                    const y = plotH - (stackedVal / totalMax) * plotH;
                    return { x, y };
                  });
              const areaD = `${pathD} L${prevPoints.map(p => `${p.x},${p.y}`).join(' L')} Z`;
              const color = CHART_COLORS[si % CHART_COLORS.length];
              return (
                <g key={si}>
                  <path className="chart-element" d={areaD} fill={color} opacity={0.25} />
                  <path className="chart-element" d={pathD} fill="none" stroke={color} strokeWidth={2} />
                </g>
              );
            })}
          </g>
        );
      }
      
      case 'pie': {
        const cx = width / 2;
        const cy = height / 2;
        const outerR = Math.min(plotW, plotH) / 2 - 10;
        const total = values[0]?.reduce((a, b) => a + Math.abs(b), 0) || 1;
        let angle = -Math.PI / 2;
        return (
          <g>
            {values[0]?.map((val, i) => {
              const sliceAngle = (Math.abs(val) / total) * Math.PI * 2;
              const startAngle = angle;
              angle += sliceAngle;
              const endAngle = angle;
              const largeArc = sliceAngle > Math.PI ? 1 : 0;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              
              const x1 = cx + outerR * Math.cos(startAngle);
              const y1 = cy + outerR * Math.sin(startAngle);
              const x2 = cx + outerR * Math.cos(endAngle);
              const y2 = cy + outerR * Math.sin(endAngle);
              const d = `M${cx},${cy} L${x1},${y1} A${outerR},${outerR} 0 ${largeArc} 1 ${x2},${y2} Z`;
              const midAngle = startAngle + sliceAngle / 2;
              const lx = cx + (outerR + 15) * Math.cos(midAngle);
              const ly = cy + (outerR + 15) * Math.sin(midAngle);
              return (
                <g key={i}>
                  <path className="chart-element" d={d} fill={color} opacity={0.85} stroke="var(--bg-primary)" strokeWidth={1.5} />
                  {sliceAngle > 0.25 && (
                    <text x={lx} y={ly} textAnchor="middle" fontSize={9} fill="var(--text-muted)">{labels[i]?.slice(0, 8)}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }

      case 'donut': {
        const cx = width / 2;
        const cy = height / 2;
        const outerR = Math.min(plotW, plotH) / 2 - 10;
        const innerR = outerR * 0.55;
        const total = values[0]?.reduce((a, b) => a + Math.abs(b), 0) || 1;
        let angle = -Math.PI / 2;
        return (
          <g>
            {values[0]?.map((val, i) => {
              const sliceAngle = (Math.abs(val) / total) * Math.PI * 2;
              const startAngle = angle;
              angle += sliceAngle;
              const endAngle = angle;
              const largeArc = sliceAngle > Math.PI ? 1 : 0;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              
              const x1 = cx + outerR * Math.cos(startAngle);
              const y1 = cy + outerR * Math.sin(startAngle);
              const x2 = cx + outerR * Math.cos(endAngle);
              const y2 = cy + outerR * Math.sin(endAngle);
              const ix1 = cx + innerR * Math.cos(startAngle);
              const iy1 = cy + innerR * Math.sin(startAngle);
              const ix2 = cx + innerR * Math.cos(endAngle);
              const iy2 = cy + innerR * Math.sin(endAngle);
              const d = `M${ix1},${iy1} L${x1},${y1} A${outerR},${outerR} 0 ${largeArc} 1 ${x2},${y2} L${ix2},${iy2} A${innerR},${innerR} 0 ${largeArc} 0 ${ix1},${iy1} Z`;
              return (
                <path key={i} className="chart-element" d={d} fill={color} opacity={0.85} stroke="var(--bg-primary)" strokeWidth={2} />
              );
            })}
            <circle cx={cx} cy={cy} r={innerR - 2} fill="var(--bg-secondary)" />
            <text x={cx} y={cy} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-primary)">
              {total.toLocaleString()}
            </text>
            <text x={cx} y={cy + 12} textAnchor="middle" fontSize={8} fill="var(--text-muted)">
              TOTAL
            </text>
          </g>
        );
      }

      case 'sunburst': {
        const cx = width / 2;
        const cy = height / 2;
        const innerRingR1 = 30;
        const innerRingR2 = 65;
        const outerRingR1 = 65;
        const outerRingR2 = 105;
        const items = labels.slice(0, 7);
        const ringVals = values[0]?.slice(0, 7) || [];
        const ringTotal = ringVals.reduce((a, b) => a + Math.abs(b), 0) || 1;
        let angleStart = -Math.PI / 2;
        return (
          <g>
            {items.map((label, i) => {
              const sliceAngle = (Math.abs(ringVals[i] || 10) / ringTotal) * Math.PI * 2;
              const startAngle = angleStart;
              angleStart += sliceAngle;
              const endAngle = angleStart;
              const largeArc = sliceAngle > Math.PI ? 1 : 0;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              
              const ix1 = cx + innerRingR1 * Math.cos(startAngle);
              const iy1 = cy + innerRingR1 * Math.sin(startAngle);
              const ix2 = cx + innerRingR2 * Math.cos(startAngle);
              const iy2 = cy + innerRingR2 * Math.sin(startAngle);
              const ix3 = cx + innerRingR2 * Math.cos(endAngle);
              const iy3 = cy + innerRingR2 * Math.sin(endAngle);
              const ix4 = cx + innerRingR1 * Math.cos(endAngle);
              const iy4 = cy + innerRingR1 * Math.sin(endAngle);
              const innerD = `M ${ix1} ${iy1} L ${ix2} ${iy2} A ${innerRingR2} ${innerRingR2} 0 ${largeArc} 1 ${ix3} ${iy3} L ${ix4} ${iy4} A ${innerRingR1} ${innerRingR1} 0 ${largeArc} 0 ${ix1} ${iy1} Z`;

              const ox1 = cx + outerRingR1 * Math.cos(startAngle);
              const oy1 = cy + outerRingR1 * Math.sin(startAngle);
              const ox2 = cx + outerRingR2 * Math.cos(startAngle);
              const oy2 = cy + outerRingR2 * Math.sin(startAngle);
              const ox3 = cx + outerRingR2 * Math.cos(endAngle);
              const oy3 = cy + outerRingR2 * Math.sin(endAngle);
              const ox4 = cx + outerRingR1 * Math.cos(endAngle);
              const oy4 = cy + outerRingR1 * Math.sin(endAngle);
              const outerD = `M ${ox1} ${oy1} L ${ox2} ${oy2} A ${outerRingR2} ${outerRingR2} 0 ${largeArc} 1 ${ox3} ${oy3} L ${ox4} ${oy4} A ${outerRingR1} ${outerRingR1} 0 ${largeArc} 0 ${ox1} ${oy1} Z`;

              return (
                <g key={i} className="chart-element">
                  <path d={innerD} fill={color} opacity={0.9} stroke="var(--bg-primary)" strokeWidth={1} />
                  <path d={outerD} fill={color} opacity={0.6} stroke="var(--bg-primary)" strokeWidth={1} />
                </g>
              );
            })}
          </g>
        );
      }
      
      case 'scatter': {
        const xVals = values[0] || [];
        const yVals = values[1] || values[0] || [];
        const xMax = Math.max(...xVals, 1);
        const yMax = Math.max(...yVals, 1);
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={`h${i}`} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {xVals.map((xv, i) => {
              const x = (xv / xMax) * plotW;
              const y = plotH - (yVals[i] / yMax) * plotH;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return <circle key={i} className="chart-element" cx={x} cy={y} r={6} fill={color} opacity={0.8} stroke="var(--bg-primary)" strokeWidth={1} />;
            })}
          </g>
        );
      }

      case 'bubble': {
        const xVals = values[0] || [];
        const yVals = values[1] || values[0] || [];
        const xMax = Math.max(...xVals, 1);
        const yMax = Math.max(...yVals, 1);
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={`h${i}`} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {xVals.map((xv, i) => {
              const x = (xv / xMax) * plotW;
              const y = plotH - (yVals[i] / yMax) * plotH;
              const r = 5 + (xv / xMax) * 15;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return <circle key={i} className="chart-element" cx={x} cy={y} r={r} fill={color} opacity={0.65} stroke={color} strokeWidth={1.5} />;
            })}
          </g>
        );
      }
      
      case 'heatmap': {
        const n = labels.length;
        const cols = Math.ceil(Math.sqrt(n));
        const rows = Math.ceil(n / cols);
        const cellW = plotW / cols;
        const cellH = plotH / rows;
        const series = values[0] || [];
        const sMax = Math.max(...series, 1);
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {labels.map((label, i) => {
              const col = i % cols;
              const row = Math.floor(i / cols);
              const intensity = (series[i] || 0) / sMax;
              const color = CHART_COLORS[Math.floor(intensity * (CHART_COLORS.length - 1))];
              return (
                <g key={i}>
                  <rect className="chart-element" x={col * cellW + 1} y={row * cellH + 1} width={cellW - 2} height={cellH - 2} rx={2} fill={color} opacity={0.3 + intensity * 0.7} />
                  {cellW > 30 && <text x={col * cellW + cellW / 2} y={row * cellH + cellH / 2 + 3} textAnchor="middle" fontSize={8} fill="var(--bg-primary)" fontWeight={600}>{label.slice(0, 4)}</text>}
                </g>
              );
            })}
          </g>
        );
      }

      case 'treemap': {
        const n = labels.length;
        const series = values[0] || [];
        const total = series.reduce((a, b) => a + b, 0) || 1;
        let runningX = 0;
        
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {labels.map((label, i) => {
              const val = series[i] || 0;
              const cellW = (val / total) * plotW;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              const x = runningX;
              runningX += cellW;
              
              return (
                <g key={i}>
                  <rect className="chart-element" x={x + 1} y={1} width={Math.max(1, cellW - 2)} height={plotH - 2} rx={6} fill={color} opacity={0.8} />
                  {cellW > 35 && (
                    <text x={x + cellW / 2} y={plotH / 2} textAnchor="middle" fontSize={9} fill="var(--bg-primary)" fontWeight={600}>
                      {label.slice(0, 8)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      
      case 'radar': {
        const cx = width / 2;
        const cy = height / 2;
        const r = Math.min(plotW, plotH) / 2 - 20;
        const n = labels.length || 1;
        const series = values[0] || [];
        const seriesMax = Math.max(...series, 1);
        
        const gridLines = Array.from({ length: 4 }).map((_, i) => {
          const gr = r * ((i + 1) / 4);
          const pts = Array.from({ length: n }).map((_, j) => {
            const a = (j / n) * Math.PI * 2 - Math.PI / 2;
            return `${cx + gr * Math.cos(a)},${cy + gr * Math.sin(a)}`;
          }).join(' ');
          return <polygon key={i} points={pts} fill="none" stroke="var(--border)" strokeWidth={0.5} />;
        });
        
        const dataPts = series.map((v, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const dr = (v / seriesMax) * r;
          return `${cx + dr * Math.cos(a)},${cy + dr * Math.sin(a)}`;
        }).join(' ');
        
        return (
          <g>
            {gridLines}
            <polygon className="chart-element" points={dataPts} fill={CHART_COLORS[0]} fillOpacity={0.2} stroke={CHART_COLORS[0]} strokeWidth={2.5} />
            {series.map((v, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              const dr = (v / seriesMax) * r;
              const labelR2 = r + 15;
              return (
                <g key={i}>
                  <circle className="chart-element" cx={cx + dr * Math.cos(a)} cy={cy + dr * Math.sin(a)} r={4} fill={CHART_COLORS[0]} />
                  <text x={cx + labelR2 * Math.cos(a)} y={cy + labelR2 * Math.sin(a) + 3} textAnchor="middle" fontSize={8} fill="var(--text-muted)">{labels[i]?.slice(0, 8)}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'polar': {
        const cx = width / 2;
        const cy = height / 2;
        const maxRadius = Math.min(plotW, plotH) / 2 - 20;
        const totalSlices = labels.length;
        const sliceAngle = (2 * Math.PI) / totalSlices;
        const series = values[0] || [];
        const seriesMax = Math.max(...series, 1);
        let angle = -Math.PI / 2;

        return (
          <g>
            {series.map((val, i) => {
              const startAngle = angle;
              angle += sliceAngle;
              const endAngle = angle;
              const largeArc = sliceAngle > Math.PI ? 1 : 0;
              const radius = (val / seriesMax) * maxRadius;
              const color = CHART_COLORS[i % CHART_COLORS.length];

              const x1 = cx + radius * Math.cos(startAngle);
              const y1 = cy + radius * Math.sin(startAngle);
              const x2 = cx + radius * Math.cos(endAngle);
              const y2 = cy + radius * Math.sin(endAngle);
              const d = `M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${largeArc} 1 ${x2},${y2} Z`;

              return (
                <path key={i} className="chart-element" d={d} fill={color} opacity={0.8} stroke="var(--bg-primary)" strokeWidth={1} />
              );
            })}
          </g>
        );
      }

      case 'sankey': {
        const leftX = pad.left + 40;
        const rightX = width - pad.right - 40;
        const nodeW = 14;
        const nodeH = 30;
        const leftNodes = labels.slice(0, 5);
        const rightNodes = numericHeaders.slice(0, 5);
        const flowValues = values[0]?.slice(0, 5) || [];
        const flowSum = flowValues.reduce((a, b) => a + b, 0) || 1;

        return (
          <g>
            {leftNodes.map((label, i) => {
              const y = pad.top + (i / Math.max(1, leftNodes.length - 1)) * plotH;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={`src-${i}`}>
                  <rect className="chart-element" x={leftX} y={y - nodeH/2} width={nodeW} height={nodeH} rx={3} fill={color} />
                  <text x={leftX - 8} y={y + 4} textAnchor="end" fontSize={9} fill="var(--text-primary)">{label}</text>
                </g>
              );
            })}
            {rightNodes.map((label, i) => {
              const y = pad.top + (i / Math.max(1, rightNodes.length - 1)) * plotH;
              const color = CHART_COLORS[(i + 5) % CHART_COLORS.length];
              return (
                <g key={`dst-${i}`}>
                  <rect className="chart-element" x={rightX - nodeW} y={y - nodeH/2} width={nodeW} height={nodeH} rx={3} fill={color} />
                  <text x={rightX + 8} y={y + 4} textAnchor="start" fontSize={9} fill="var(--text-primary)">{label}</text>
                </g>
              );
            })}
            {leftNodes.map((_, i) => {
              const srcY = pad.top + (i / Math.max(1, leftNodes.length - 1)) * plotH;
              const dstY = pad.top + (i / Math.max(1, rightNodes.length - 1)) * plotH;
              const linkThickness = Math.max(2, (flowValues[i] || 10) / flowSum * 40);
              const color = CHART_COLORS[i % CHART_COLORS.length];
              const d = `M ${leftX + nodeW} ${srcY} C ${(leftX + rightX)/2} ${srcY}, ${(leftX + rightX)/2} ${dstY}, ${rightX - nodeW} ${dstY}`;
              return (
                <path key={`link-${i}`} className="chart-element" d={d} fill="none" stroke={color} strokeWidth={linkThickness} opacity={0.25} />
              );
            })}
          </g>
        );
      }

      case 'funnel': {
        const cx = width / 2;
        const funnelLabels = labels.slice(0, 5);
        const funnelVals = values[0]?.slice(0, 5) || [];
        const funnelMax = Math.max(...funnelVals, 1);
        const stepH = plotH / funnelLabels.length;

        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {funnelLabels.map((label, i) => {
              const val = funnelVals[i] || 0;
              const valNext = funnelVals[i + 1] || val * 0.7;
              const wTop = (val / funnelMax) * plotW * 0.7;
              const wBottom = (valNext / funnelMax) * plotW * 0.7;
              const y1 = i * stepH;
              const y2 = (i + 1) * stepH;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              const pts = `${cx - wTop/2},${y1} ${cx + wTop/2},${y1} ${cx + wBottom/2},${y2} ${cx - wBottom/2},${y2}`;
              return (
                <g key={i}>
                  <polygon className="chart-element" points={pts} fill={color} opacity={0.8} stroke="var(--bg-primary)" strokeWidth={1} />
                  <text x={cx} y={y1 + stepH / 2 + 3} textAnchor="middle" fontSize={9} fill="var(--bg-primary)" fontWeight={600}>{label}: {val}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'waterfall': {
        const waterfallLabels = labels.slice(0, 8);
        const waterfallVals = values[0]?.slice(0, 8) || [];
        const barCount = waterfallLabels.length;
        const barW = Math.max(6, (plotW / barCount) * 0.6);
        const gap = (plotW / barCount) * 0.4;
        let cumulative = 0;
        const totalVal = waterfallVals.reduce((a, b) => a + b, 0);
        const maxCum = Math.max(...waterfallVals.map((_, idx) => {
          let sum = 0;
          for (let k = 0; k <= idx; k++) sum += waterfallVals[k];
          return Math.abs(sum);
        }), Math.abs(totalVal), 1);

        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {waterfallLabels.map((label, i) => {
              const val = waterfallVals[i] || 0;
              const prevCum = cumulative;
              cumulative += val;
              const y1 = plotH - (Math.max(prevCum, cumulative) / maxCum) * plotH * 0.8;
              const y2 = plotH - (Math.min(prevCum, cumulative) / maxCum) * plotH * 0.8;
              const barH = Math.max(2, y2 - y1);
              const x = i * (barW + gap) + gap / 2;
              const color = val >= 0 ? '#06d6a0' : '#ef476f';
              return (
                <g key={i}>
                  <rect className="chart-element" x={x} y={y1} width={barW} height={barH} rx={2} fill={color} opacity={0.85} />
                  {i > 0 && (
                    <line x1={x - gap} y1={plotH - (prevCum / maxCum) * plotH * 0.8} x2={x} y2={plotH - (prevCum / maxCum) * plotH * 0.8} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="2,2" />
                  )}
                  <text x={x + barW / 2} y={plotH + 14} textAnchor="middle" fontSize={9} fill="var(--text-muted)" transform={`rotate(-30,${x + barW / 2},${plotH + 14})`}>{label.slice(0, 8)}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'boxPlot': {
        const boxLabels = labels.slice(0, 5);
        const boxValues = values[0]?.slice(0, 5) || [];
        const boxCount = boxLabels.length;
        const boxW = Math.max(10, (plotW / boxCount) * 0.4);
        const gap = (plotW / boxCount) * 0.6;
        const maxBox = Math.max(...boxValues, 1);

        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const y = (i / 4) * plotH;
              return <line key={i} x1={0} y1={y} x2={plotW} y2={y} stroke="var(--border)" strokeWidth={0.5} />;
            })}
            {boxLabels.map((label, i) => {
              const val = boxValues[i] || 0;
              const medianY = plotH - (val / maxBox) * plotH * 0.7;
              const q1Y = medianY + 20;
              const q3Y = medianY - 20;
              const minY = q1Y + 25;
              const maxY = q3Y - 25;
              const x = i * (boxW + gap) + gap / 2;
              const cx = x + boxW / 2;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={i} className="chart-element">
                  <line x1={cx} y1={minY} x2={cx} y2={maxY} stroke={color} strokeWidth={1.5} />
                  <rect x={x} y={q3Y} width={boxW} height={q1Y - q3Y} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2} />
                  <line x1={x} y1={medianY} x2={x + boxW} y2={medianY} stroke={color} strokeWidth={3} />
                  <line x1={cx - boxW/3} y1={minY} x2={cx + boxW/3} y2={minY} stroke={color} strokeWidth={1.5} />
                  <line x1={cx - boxW/3} y1={maxY} x2={cx + boxW/3} y2={maxY} stroke={color} strokeWidth={1.5} />
                  <text x={cx} y={plotH + 14} textAnchor="middle" fontSize={9} fill="var(--text-muted)">{label.slice(0, 8)}</text>
                </g>
              );
            })}
          </g>
        );
      }

      case 'choropleth': {
        const mapRegions = [
          { name: 'North America', d: 'M 50 80 Q 80 40, 150 60 T 220 140 T 150 220 Z' },
          { name: 'South America', d: 'M 160 230 Q 180 280, 210 350 T 150 380 Z' },
          { name: 'Europe', d: 'M 280 80 Q 320 60, 380 90 T 360 140 Z' },
          { name: 'Africa', d: 'M 290 160 Q 340 180, 380 250 T 310 320 Z' },
          { name: 'Asia', d: 'M 390 80 Q 480 60, 520 120 T 420 220 Z' },
          { name: 'Australia', d: 'M 450 260 Q 480 290, 510 340 T 430 320 Z' },
        ];
        const mapVals = values[0]?.slice(0, 6) || [];
        const mapMax = Math.max(...mapVals, 1);
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {mapRegions.map((region, i) => {
              const val = mapVals[i] || 0;
              const intensity = val / mapMax;
              const color = CHART_COLORS[i % CHART_COLORS.length];
              return (
                <g key={region.name} className="chart-element">
                  <path d={region.d} fill={color} fillOpacity={0.15 + intensity * 0.75} stroke="var(--bg-primary)" strokeWidth={1.5} />
                  {i < 5 && (
                    <text x={i * 90 + 30} y={plotH + 20} fontSize={8} fill="var(--text-muted)">{region.name}: {val.toFixed(0)}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      
      default: {
        const barCount = labels.length;
        const barW = Math.max(4, (plotW / barCount) * 0.7);
        const gap = (plotW / barCount) * 0.3;
        return (
          <g transform={`translate(${pad.left},${pad.top})`}>
            {labels.map((label, i) => {
              const val = values[0]?.[i] || 0;
              const barH = (val / range) * plotH;
              const x = i * (barW + gap) + gap / 2;
              return <rect key={i} className="chart-element" x={x} y={plotH - barH} width={barW} height={barH} rx={4} fill={CHART_COLORS[i % CHART_COLORS.length]} opacity={0.85} />;
            })}
          </g>
        );
      }
    }
  };

  return (
    <svg ref={activeSvgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <text x={width / 2} y={20} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--text-primary)">
        {numericHeaders[0] || 'Chart'} {activeChartType !== 'pie' && activeChartType !== 'donut' && activeChartType !== 'radar' ? 'by' : ''} {headers[0] || ''}
      </text>
      {renderChart()}
    </svg>
  );
}
