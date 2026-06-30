import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Clipboard, FileSpreadsheet, Sparkles } from 'lucide-react';
import { useDataParser } from '../hooks/useDataParser';

const SAMPLE_DATASETS: { name: string; data: string }[] = [
  {
    name: '🍕 Pizza Sales',
    data: `Type,Sales,Revenue\nMargherita,245,4900\nPepperoni,312,7800\nHawaiian,178,4450\nVegetarian,156,3900\nBBQ Chicken,201,5525\nSupreme,189,5670\nFour Cheese,134,4020\nMeat Lovers,267,8010`,
  },
  {
    name: '📈 Monthly Revenue',
    data: `Month,Revenue,Expenses,Profit\nJan,42000,31000,11000\nFeb,45000,29000,16000\nMar,51000,33000,18000\nApr,48000,35000,13000\nMay,55000,32000,23000\nJun,61000,38000,23000\nJul,58000,36000,22000\nAug,63000,34000,29000\nSep,69000,40000,29000\nOct,72000,42000,30000\nNov,78000,45000,33000\nDec,85000,48000,37000`,
  },
  {
    name: '🌍 Country Stats',
    data: `Country,Population,GDP,LifeExpectancy\nUSA,331002651,21433225,78.9\nChina,1439323776,14342903,76.9\nIndia,1380004385,2875142,69.7\nBrazil,212559417,1839758,75.9\nGermany,83783942,3845630,81.3\nJapan,126476461,5081770,84.6\nUK,67886011,2827113,81.3\nFrance,65273511,2715518,82.7\nAustralia,25499884,1392681,83.4\nCanada,37742154,1736426,82.3`,
  },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function DataImportModal({ isOpen, onClose }: Props) {
  const { parseAndLoad, parseFile, parseClipboard } = useDataParser();
  const [dragOver, setDragOver] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const ok = await parseFile(file);
      if (ok) onClose();
    }
  }, [parseFile, onClose]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ok = await parseFile(file);
      if (ok) onClose();
    }
  }, [parseFile, onClose]);

  const handlePaste = useCallback(() => {
    if (pasteText.trim()) {
      const ok = parseAndLoad(pasteText, 'Manual Paste');
      if (ok) onClose();
    }
  }, [pasteText, parseAndLoad, onClose]);

  const handleClipboard = useCallback(async () => {
    const ok = await parseClipboard();
    if (ok) onClose();
  }, [parseClipboard, onClose]);

  const loadSample = useCallback((data: string, name: string) => {
    const ok = parseAndLoad(data, name);
    if (ok) onClose();
  }, [parseAndLoad, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Import Data</h3>
              <button onClick={onClose} className="w-6 h-6 rounded-md flex items-center justify-center hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 py-8 rounded-xl cursor-pointer transition-all"
                style={{
                  border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
                  background: dragOver ? 'var(--bg-tertiary)' : 'transparent',
                }}
              >
                <Upload className="w-8 h-8" style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Drop CSV/JSON file here or click to browse</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Supports .csv, .json, .tsv</p>
                <input ref={fileRef} type="file" accept=".csv,.json,.tsv,.txt" onChange={handleFileSelect} className="hidden" />
              </div>

              {/* Clipboard */}
              <button
                onClick={handleClipboard}
                className="w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-all hover:scale-[1.01]"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
              >
                <Clipboard className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <span className="text-sm font-medium">Paste from Clipboard (Ctrl+V)</span>
              </button>

              {/* Manual paste */}
              <textarea
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                placeholder="Or paste your data here..."
                className="w-full h-24 px-3 py-2 rounded-xl text-xs resize-none"
                style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}
              />
              {pasteText.trim() && (
                <button onClick={handlePaste} className="w-full py-2 rounded-xl text-sm font-medium transition-all hover:scale-[1.01]" style={{ background: 'var(--accent)', color: 'var(--bg-primary)' }}>
                  Load Pasted Data
                </button>
              )}

              {/* Sample datasets */}
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Or try a sample dataset:</p>
                <div className="grid grid-cols-3 gap-2">
                  {SAMPLE_DATASETS.map(ds => (
                    <button
                      key={ds.name}
                      onClick={() => loadSample(ds.data, ds.name)}
                      className="px-3 py-2 rounded-lg text-xs font-medium transition-all hover:scale-105"
                      style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                    >
                      {ds.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
