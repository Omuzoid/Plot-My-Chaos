import { useCallback, useRef, useState, useEffect } from 'react';
import { Grid } from 'react-window';
import { useDataStore } from '../store/dataStore';
import { useDataParser } from '../hooks/useDataParser';
import { useDataCleaner } from '../hooks/useDataCleaner';
import { Sparkles, Plus, Trash2, Download } from 'lucide-react';

const CELL_WIDTH = 140;
const CELL_HEIGHT = 32;
const HEADER_HEIGHT = 32;

export default function Spreadsheet() {
  const { headers, cleanedData, isDataLoaded, updateCell, addRow, deleteRow, cleaningReport } = useDataStore();
  const { parseAndLoad } = useDataParser();
  const { cleanDataset } = useDataCleaner();
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 800, height: 240 });

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setDims({ width, height: height - HEADER_HEIGHT - 40 });
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Handle paste
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      if (editingCell) return; // Don't interfere with cell editing
      const text = e.clipboardData?.getData('text');
      if (text && !isDataLoaded) {
        e.preventDefault();
        parseAndLoad(text, 'Clipboard Paste');
      }
    };
    window.addEventListener('paste', handler);
    return () => window.removeEventListener('paste', handler);
  }, [isDataLoaded, parseAndLoad, editingCell]);

  const Cell = useCallback(({ columnIndex, rowIndex, style }: { columnIndex: number; rowIndex: number; style: React.CSSProperties }) => {
    const value = cleanedData[rowIndex]?.[columnIndex] ?? '';
    const isEditing = editingCell?.row === rowIndex && editingCell?.col === columnIndex;

    return (
      <div
        style={{
          ...style,
          borderRight: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-primary)',
          background: isEditing ? 'var(--bg-tertiary)' : rowIndex % 2 === 0 ? 'var(--bg-primary)' : 'var(--bg-secondary)',
          cursor: 'text',
        }}
        onClick={() => setEditingCell({ row: rowIndex, col: columnIndex })}
      >
        {isEditing ? (
          <input
            autoFocus
            defaultValue={value}
            onBlur={(e) => {
              updateCell(rowIndex, columnIndex, e.target.value);
              setEditingCell(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                updateCell(rowIndex, columnIndex, (e.target as HTMLInputElement).value);
                setEditingCell(null);
              }
              if (e.key === 'Escape') setEditingCell(null);
              if (e.key === 'Tab') {
                e.preventDefault();
                updateCell(rowIndex, columnIndex, (e.target as HTMLInputElement).value);
                setEditingCell({ row: rowIndex, col: Math.min(columnIndex + 1, headers.length - 1) });
              }
            }}
            className="w-full bg-transparent border-none outline-none text-xs"
            style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}
          />
        ) : (
          <span className="truncate">{value}</span>
        )}
      </div>
    );
  }, [cleanedData, editingCell, headers.length, updateCell]);

  if (!isDataLoaded) {
    return (
      <div
        ref={containerRef}
        className="flex items-center justify-center h-full"
        style={{ background: 'var(--bg-primary)', border: '1px dashed var(--border)', borderRadius: '12px', margin: '8px' }}
      >
        <div className="text-center space-y-3">
          <div className="text-4xl">📊</div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No data loaded</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Upload a CSV/JSON file or paste data with Ctrl+V</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col h-full" style={{ background: 'var(--bg-primary)' }}>
      {/* Toolbar */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 border-b shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {cleanedData.length} rows × {headers.length} cols
        </span>
        <div className="flex-1" />
        {cleaningReport && (
          <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent)' }}>
            Cleaned: -{cleaningReport.duplicatesRemoved} dupes, {cleaningReport.nullsFilled} fills
          </span>
        )}
        <button onClick={cleanDataset} className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all hover:scale-105" style={{ background: 'var(--accent)', color: 'var(--bg-primary)' }}>
          <Sparkles className="w-3 h-3" /> Clean
        </button>
        <button onClick={addRow} className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] transition-all hover:scale-105" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
          <Plus className="w-3 h-3" /> Row
        </button>
      </div>

      {/* Column Headers */}
      <div className="flex shrink-0" style={{ borderBottom: '2px solid var(--border)' }}>
        <div className="w-10 shrink-0 flex items-center justify-center text-[10px]" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)', height: HEADER_HEIGHT }}>#</div>
        {headers.map((h, i) => (
          <div
            key={i}
            className="shrink-0 flex items-center px-2 text-[11px] font-semibold truncate"
            style={{
              width: CELL_WIDTH,
              height: HEADER_HEIGHT,
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              borderRight: '1px solid var(--border)',
            }}
          >
            {h}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-hidden">
        <Grid
          columnCount={headers.length}
          columnWidth={CELL_WIDTH}
          rowCount={cleanedData.length}
          rowHeight={CELL_HEIGHT}
          style={{ width: dims.width, height: Math.max(dims.height, 100) }}
          cellComponent={Cell}
          cellProps={{}}
        />
      </div>
    </div>
  );
}
