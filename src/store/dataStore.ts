import { create } from 'zustand';

export type ColumnType = 'string' | 'number' | 'date' | 'boolean' | 'unknown';

export type ChartType = 
  | 'bar' | 'horizontalBar' | 'stackedBar'
  | 'line' | 'area' | 'stackedArea'
  | 'pie' | 'donut' | 'sunburst'
  | 'scatter' | 'bubble'
  | 'heatmap' | 'treemap'
  | 'radar' | 'polar'
  | 'sankey' | 'funnel'
  | 'waterfall' | 'boxPlot'
  | 'choropleth' | 'histogram';

export interface ColumnSchema {
  name: string;
  type: ColumnType;
  index: number;
  uniqueValues: number;
  nullCount: number;
  sample: unknown[];
}

export interface CleaningReport {
  duplicatesRemoved: number;
  nullsFilled: number;
  typesCoerced: number;
  columnsNormalized: number;
  timestamp: number;
}

interface DataState {
  // Raw data
  rawData: string[][];
  headers: string[];
  cleanedData: string[][];
  columnSchemas: ColumnSchema[];
  
  // Chart state
  activeChartType: ChartType;
  recommendedChartTypes: ChartType[];
  
  // Cleaning
  cleaningReport: CleaningReport | null;
  isDataLoaded: boolean;
  fileName: string;
  
  // Actions
  setRawData: (data: string[][], headers: string[], fileName?: string) => void;
  setCleanedData: (data: string[][]) => void;
  setColumnSchemas: (schemas: ColumnSchema[]) => void;
  setActiveChartType: (type: ChartType) => void;
  setRecommendedChartTypes: (types: ChartType[]) => void;
  setCleaningReport: (report: CleaningReport) => void;
  clearData: () => void;
  updateCell: (row: number, col: number, value: string) => void;
  addRow: () => void;
  deleteRow: (index: number) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  rawData: [],
  headers: [],
  cleanedData: [],
  columnSchemas: [],
  activeChartType: 'bar',
  recommendedChartTypes: [],
  cleaningReport: null,
  isDataLoaded: false,
  fileName: '',
  
  setRawData: (data, headers, fileName = 'Untitled') => set({
    rawData: data,
    headers,
    cleanedData: data,
    isDataLoaded: true,
    fileName,
    cleaningReport: null,
  }),
  
  setCleanedData: (data) => set({ cleanedData: data }),
  setColumnSchemas: (schemas) => set({ columnSchemas: schemas }),
  setActiveChartType: (type) => set({ activeChartType: type }),
  setRecommendedChartTypes: (types) => set({ recommendedChartTypes: types }),
  setCleaningReport: (report) => set({ cleaningReport: report }),
  
  clearData: () => set({
    rawData: [],
    headers: [],
    cleanedData: [],
    columnSchemas: [],
    activeChartType: 'bar',
    recommendedChartTypes: [],
    cleaningReport: null,
    isDataLoaded: false,
    fileName: '',
  }),
  
  updateCell: (row, col, value) => {
    const newData = [...get().cleanedData];
    if (newData[row]) {
      newData[row] = [...newData[row]];
      newData[row][col] = value;
      set({ cleanedData: newData });
    }
  },
  
  addRow: () => {
    const { cleanedData, headers } = get();
    const newRow = new Array(headers.length).fill('');
    set({ cleanedData: [...cleanedData, newRow] });
  },
  
  deleteRow: (index) => {
    const newData = get().cleanedData.filter((_, i) => i !== index);
    set({ cleanedData: newData });
  },
}));
