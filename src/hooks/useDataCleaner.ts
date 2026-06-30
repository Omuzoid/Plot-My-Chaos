import { useCallback } from 'react';
import { useDataStore, type CleaningReport } from '../store/dataStore';

export function useDataCleaner() {
  const { cleanedData, headers, columnSchemas, setCleanedData, setCleaningReport } = useDataStore();
  
  const cleanDataset = useCallback(() => {
    if (cleanedData.length === 0) return;
    
    let data = cleanedData.map(row => [...row]);
    let duplicatesRemoved = 0;
    let nullsFilled = 0;
    let typesCoerced = 0;
    let columnsNormalized = 0;
    
    // 1. Remove duplicate rows
    const seen = new Set<string>();
    const deduped: string[][] = [];
    for (const row of data) {
      const key = JSON.stringify(row);
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(row);
      } else {
        duplicatesRemoved++;
      }
    }
    data = deduped;
    
    // 2. Handle empty values and type coercion
    for (let colIdx = 0; colIdx < headers.length; colIdx++) {
      const schema = columnSchemas[colIdx];
      if (!schema) continue;
      
      for (let rowIdx = 0; rowIdx < data.length; rowIdx++) {
        const val = data[rowIdx][colIdx];
        
        // Fill empty values
        if (val === '' || val === undefined || val === null) {
          if (schema.type === 'number') {
            data[rowIdx][colIdx] = '0';
            nullsFilled++;
          } else if (schema.type === 'string') {
            data[rowIdx][colIdx] = 'N/A';
            nullsFilled++;
          }
          continue;
        }
        
        // Type coercion for numbers
        if (schema.type === 'number') {
          const cleaned = val.replace(/[,$%\s]/g, '');
          const num = parseFloat(cleaned);
          if (!isNaN(num) && cleaned !== val) {
            data[rowIdx][colIdx] = String(num);
            typesCoerced++;
          }
        }
        
        // Trim whitespace from strings
        if (schema.type === 'string') {
          const trimmed = val.trim();
          if (trimmed !== val) {
            data[rowIdx][colIdx] = trimmed;
            columnsNormalized++;
          }
        }
      }
    }
    
    // Remove completely empty rows
    const beforeEmpty = data.length;
    data = data.filter(row => row.some(cell => cell !== '' && cell !== '0' && cell !== 'N/A'));
    duplicatesRemoved += beforeEmpty - data.length;
    
    setCleanedData(data);
    
    const report: CleaningReport = {
      duplicatesRemoved,
      nullsFilled,
      typesCoerced,
      columnsNormalized,
      timestamp: Date.now(),
    };
    setCleaningReport(report);
    
    return report;
  }, [cleanedData, headers, columnSchemas, setCleanedData, setCleaningReport]);
  
  return { cleanDataset };
}
