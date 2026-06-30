import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Image, FileText, Code, Share2, Copy, Check } from 'lucide-react';
import { useDataStore } from '../store/dataStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  chartSvgRef?: React.RefObject<SVGSVGElement | null>;
}

export default function ExportModal({ isOpen, onClose, chartSvgRef }: Props) {
  const { cleanedData, headers, fileName } = useDataStore();
  const [copied, setCopied] = useState('');

  const exportCSV = useCallback(() => {
    const csv = [headers.join(','), ...cleanedData.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${fileName || 'data'}.csv`; a.click();
    URL.revokeObjectURL(url);
  }, [cleanedData, headers, fileName]);

  const exportJSON = useCallback(() => {
    const data = cleanedData.map(row => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = row[i] || ''; });
      return obj;
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${fileName || 'data'}.json`; a.click();
    URL.revokeObjectURL(url);
  }, [cleanedData, headers, fileName]);

  const getResolvedSVGString = useCallback(() => {
    if (!chartSvgRef?.current) return '';
    const svgStr = new XMLSerializer().serializeToString(chartSvgRef.current);
    const computed = window.getComputedStyle(document.documentElement);
    let resolvedSvgStr = svgStr;
    const varRegex = /var\((--[^)]+)\)/g;
    resolvedSvgStr = resolvedSvgStr.replace(varRegex, (match, varName) => {
      return computed.getPropertyValue(varName).trim() || '#ffffff';
    });
    return resolvedSvgStr;
  }, [chartSvgRef]);

  const exportSVG = useCallback(() => {
    const svgStr = getResolvedSVGString();
    if (!svgStr) return;
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${fileName || 'chart'}.svg`; a.click();
    URL.revokeObjectURL(url);
  }, [getResolvedSVGString, fileName]);

  const exportPNG = useCallback(() => {
    const svgStr = getResolvedSVGString();
    if (!svgStr) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 800;
    const ctx = canvas.getContext('2d')!;
    const img = new window.Image();
    img.onload = () => {
      const bgColor = window.getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim() || '#0a0a0f';
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 1200, 800);
      ctx.drawImage(img, 0, 0, 1200, 800);
      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${fileName || 'chart'}.png`; a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStr)));
  }, [getResolvedSVGString, fileName]);

  const shareId = `${Date.now().toString(36)}`;
  const embedCode = `<iframe src="https://plotmychaos.com/share/${shareId}" width="800" height="600" frameborder="0"></iframe>`;

  const copyToClipboard = useCallback((text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  }, []);

  const exports = [
    { label: 'CSV', icon: FileText, desc: 'Spreadsheet data', action: exportCSV },
    { label: 'JSON', icon: Code, desc: 'Structured data', action: exportJSON },
    { label: 'SVG', icon: Image, desc: 'Vector chart', action: exportSVG },
    { label: 'PNG', icon: Image, desc: 'Raster image', action: exportPNG },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl overflow-hidden"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Export & Share</h3>
              <button onClick={onClose} className="w-6 h-6 rounded-md flex items-center justify-center" style={{ color: 'var(--text-muted)' }}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {exports.map(exp => (
                  <button key={exp.label} onClick={exp.action} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02]" style={{ background: 'var(--bg-tertiary)' }}>
                    <exp.icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                    <div className="text-left">
                      <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{exp.label}</div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{exp.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
              {/* Share link */}
              <div className="space-y-2">
                <p className="text-xs font-medium flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><Share2 className="w-3 h-3" /> Share Link</p>
                <div className="flex gap-2">
                  <input readOnly value={`plotmychaos.com/share/${shareId}`} className="flex-1 px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }} />
                  <button onClick={() => copyToClipboard(`https://plotmychaos.com/share/${shareId}`, 'link')} className="px-3 rounded-lg" style={{ background: 'var(--accent)', color: 'var(--bg-primary)' }}>
                    {copied === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {/* Embed */}
              <div className="space-y-2">
                <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Embed Code</p>
                <div className="flex gap-2">
                  <code className="flex-1 px-3 py-2 rounded-lg text-[10px] overflow-hidden" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{embedCode}</code>
                  <button onClick={() => copyToClipboard(embedCode, 'embed')} className="px-3 rounded-lg" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                    {copied === 'embed' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
