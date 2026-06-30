import { useCallback } from 'react';
import { useDataStore, type ColumnType, type ColumnSchema } from '../store/dataStore';

function detectColumnType(values: string[]): ColumnType {
  const nonEmpty = values.filter(v => v !== '' && v !== null && v !== undefined);
  if (nonEmpty.length === 0) return 'unknown';
  
  const sample = nonEmpty.slice(0, 50);
  
  // Check boolean
  const boolValues = new Set(['true', 'false', 'yes', 'no', '1', '0']);
  if (sample.every(v => boolValues.has(v.toLowerCase()))) return 'boolean';
  
  // Check number
  const numberPattern = /^-?\d*\.?\d+(%|$)/;
  const numericCount = sample.filter(v => numberPattern.test(v.replace(/,/g, '').trim())).length;
  if (numericCount / sample.length > 0.8) return 'number';
  
  // Check date
  const datePatterns = [
    /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/,
    /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/,
    /^\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i,
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}/i,
    /^\d{4}$/,
  ];
  const dateCount = sample.filter(v => datePatterns.some(p => p.test(v.trim()))).length;
  if (dateCount / sample.length > 0.6) return 'date';
  
  return 'string';
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (current.trim()) lines.push(current);
      current = '';
      if (char === '\r' && text[i + 1] === '\n') i++;
    } else {
      current += char;
    }
  }
  if (current.trim()) lines.push(current);
  
  if (lines.length === 0) return { headers: [], rows: [] };
  
  // Detect delimiter
  const firstLine = lines[0];
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = tabCount > commaCount ? '\t' : commaCount >= semicolonCount ? ',' : ';';
  
  const splitLine = (line: string): string[] => {
    const result: string[] = [];
    let field = '';
    let inQ = false;
    for (const char of line) {
      if (char === '"') {
        inQ = !inQ;
      } else if (char === delimiter && !inQ) {
        result.push(field.trim());
        field = '';
      } else {
        field += char;
      }
    }
    result.push(field.trim());
    return result;
  };
  
  const headers = splitLine(lines[0]);
  const rows = lines.slice(1).map(splitLine);
  
  // Normalize row lengths
  const maxCols = Math.max(headers.length, ...rows.map(r => r.length));
  while (headers.length < maxCols) headers.push(`Column ${headers.length + 1}`);
  const normalizedRows = rows.map(row => {
    while (row.length < maxCols) row.push('');
    return row.slice(0, maxCols);
  });
  
  return { headers, rows: normalizedRows };
}

function parseJSON(text: string): { headers: string[]; rows: string[][] } {
  const parsed = JSON.parse(text);
  let data: Record<string, unknown>[] = [];
  
  if (Array.isArray(parsed)) {
    data = parsed;
  } else if (parsed && typeof parsed === 'object') {
    // Handle {key: [...]} format
    const keys = Object.keys(parsed);
    const firstArrayKey = keys.find(k => Array.isArray(parsed[k]));
    if (firstArrayKey) {
      data = parsed[firstArrayKey] as Record<string, unknown>[];
    } else {
      data = [parsed];
    }
  }
  
  if (data.length === 0) return { headers: [], rows: [] };
  
  const headers = Array.from(new Set(data.flatMap(obj => Object.keys(obj))));
  const rows = data.map(obj => headers.map(h => String(obj[h] ?? '')));
  
  return { headers, rows };
}

export function useDataParser() {
  const { setRawData, setColumnSchemas } = useDataStore();
  
  const parseAndLoad = useCallback((text: string, fileName: string = 'Untitled') => {
    let result: { headers: string[]; rows: string[][] };
    
    const trimmed = text.trim();
    
    // Try JSON first
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        result = parseJSON(trimmed);
      } catch {
        result = parseCSV(trimmed);
      }
    } else {
      result = parseCSV(trimmed);
    }
    
    if (result.headers.length === 0) return false;
    
    // Set raw data
    setRawData(result.rows, result.headers, fileName);
    
    // Detect column schemas
    const schemas: ColumnSchema[] = result.headers.map((name, index) => {
      const columnValues = result.rows.map(row => row[index] || '');
      const type = detectColumnType(columnValues);
      const uniqueValues = new Set(columnValues.filter(v => v !== '')).size;
      const nullCount = columnValues.filter(v => v === '' || v === null || v === undefined).length;
      const sample = columnValues.slice(0, 5);
      return { name, type, index, uniqueValues, nullCount, sample };
    });
    setColumnSchemas(schemas);
    
    return true;
  }, [setRawData, setColumnSchemas]);
  
  const parseFile = useCallback((file: File) => {
    return new Promise<boolean>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        resolve(parseAndLoad(text, file.name));
      };
      reader.onerror = () => resolve(false);
      reader.readAsText(file);
    });
  }, [parseAndLoad]);
  
  const parseClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      return parseAndLoad(text, 'Clipboard Paste');
    } catch {
      return false;
    }
  }, [parseAndLoad]);
  
  return { parseAndLoad, parseFile, parseClipboard };
}
