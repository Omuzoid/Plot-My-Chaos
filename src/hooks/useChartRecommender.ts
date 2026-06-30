import { useEffect } from 'react';
import { useDataStore, type ChartType, type ColumnSchema } from '../store/dataStore';

function recommendCharts(schemas: ColumnSchema[]): ChartType[] {
  if (schemas.length === 0) return ['bar'];
  
  const stringCols = schemas.filter(s => s.type === 'string');
  const numberCols = schemas.filter(s => s.type === 'number');
  const dateCols = schemas.filter(s => s.type === 'date');
  
  const recommendations: ChartType[] = [];
  
  // 1 string + 1 numeric = categorical comparison
  if (stringCols.length === 1 && numberCols.length === 1) {
    const uniqueCategories = stringCols[0].uniqueValues;
    if (uniqueCategories <= 8) {
      recommendations.push('pie', 'donut', 'bar', 'horizontalBar');
    } else {
      recommendations.push('bar', 'horizontalBar', 'treemap');
    }
  }
  
  // 1 string + multiple numeric = grouped comparison
  if (stringCols.length === 1 && numberCols.length > 1) {
    recommendations.push('stackedBar', 'radar', 'bar', 'heatmap');
  }
  
  // Date + numeric = time series
  if (dateCols.length >= 1 && numberCols.length >= 1) {
    recommendations.push('line', 'area', 'stackedArea');
    if (numberCols.length > 1) recommendations.push('stackedArea');
  }
  
  // 2 numeric = correlation
  if (numberCols.length === 2 && stringCols.length === 0) {
    recommendations.push('scatter', 'bubble', 'line');
  }
  
  // 3+ numeric = multivariate
  if (numberCols.length >= 3) {
    recommendations.push('heatmap', 'radar', 'polar', 'scatter');
  }
  
  // Detect geographic patterns
  const geoKeywords = ['country', 'state', 'city', 'region', 'province', 'county', 'lat', 'lon', 'longitude', 'latitude'];
  const hasGeo = schemas.some(s => geoKeywords.some(kw => s.name.toLowerCase().includes(kw)));
  if (hasGeo) {
    recommendations.push('choropleth');
  }
  
  // Funnel: if values are decreasing and we have stages
  if (stringCols.length === 1 && numberCols.length === 1) {
    recommendations.push('funnel', 'waterfall');
  }
  
  // Histogram: single numeric column
  if (numberCols.length === 1 && stringCols.length === 0) {
    recommendations.push('histogram', 'boxPlot');
  }
  
  // Default fallback
  if (recommendations.length === 0) {
    recommendations.push('bar', 'line', 'scatter');
  }
  
  // Deduplicate
  return [...new Set(recommendations)];
}

export function useChartRecommender() {
  const columnSchemas = useDataStore(s => s.columnSchemas);
  const setRecommendedChartTypes = useDataStore(s => s.setRecommendedChartTypes);
  const setActiveChartType = useDataStore(s => s.setActiveChartType);
  const isDataLoaded = useDataStore(s => s.isDataLoaded);
  
  useEffect(() => {
    if (!isDataLoaded || columnSchemas.length === 0) return;
    
    const recommendations = recommendCharts(columnSchemas);
    setRecommendedChartTypes(recommendations);
    
    // Auto-select the first recommendation
    if (recommendations.length > 0) {
      setActiveChartType(recommendations[0]);
    }
  }, [columnSchemas, isDataLoaded, setRecommendedChartTypes, setActiveChartType]);
}
