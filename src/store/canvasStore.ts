import { create } from 'zustand';

export type AppPhase = 'hero' | 'transitioning' | 'dashboard';

export type AnimationProfile = 'professional' | 'chalkDraw' | 'liquidReveal';

interface ChartNode {
  id: string;
  chartType: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked: boolean;
  zIndex: number;
}

interface CanvasState {
  // App phase
  appPhase: AppPhase;
  scrollProgress: number;
  
  // Infinite canvas viewport
  panX: number;
  panY: number;
  zoom: number;
  
  // Drag and drop
  isDragging: boolean;
  dragTarget: string | null;
  dragOffset: { x: number; y: number };
  
  // Chart nodes on canvas
  chartNodes: ChartNode[];
  selectedNodeId: string | null;
  
  // Presentation mode
  isPresentationMode: boolean;
  presentationIndex: number;
  
  // Animation profile
  animationProfile: AnimationProfile;
  
  // Mouse position (normalized -1 to 1)
  mouseX: number;
  mouseY: number;
  
  // Actions
  setAppPhase: (phase: AppPhase) => void;
  setScrollProgress: (progress: number) => void;
  setPan: (x: number, y: number) => void;
  setZoom: (zoom: number) => void;
  setDragging: (isDragging: boolean, target?: string | null, offset?: { x: number; y: number }) => void;
  addChartNode: (node: Omit<ChartNode, 'id' | 'zIndex'>) => void;
  updateChartNode: (id: string, updates: Partial<ChartNode>) => void;
  removeChartNode: (id: string) => void;
  duplicateChartNode: (id: string) => void;
  selectNode: (id: string | null) => void;
  togglePresentationMode: () => void;
  setPresentationIndex: (index: number) => void;
  setAnimationProfile: (profile: AnimationProfile) => void;
  setMouse: (x: number, y: number) => void;
}

let nodeIdCounter = 0;

export const useCanvasStore = create<CanvasState>((set, get) => ({
  appPhase: 'hero',
  scrollProgress: 0,
  panX: 0,
  panY: 0,
  zoom: 1,
  isDragging: false,
  dragTarget: null,
  dragOffset: { x: 0, y: 0 },
  chartNodes: [],
  selectedNodeId: null,
  isPresentationMode: false,
  presentationIndex: 0,
  animationProfile: 'professional',
  mouseX: 0,
  mouseY: 0,
  
  setAppPhase: (phase) => set({ appPhase: phase }),
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
  
  setDragging: (isDragging, target = null, offset = { x: 0, y: 0 }) =>
    set({ isDragging, dragTarget: target, dragOffset: offset }),
  
  addChartNode: (node) => {
    const id = `chart-${++nodeIdCounter}-${Date.now()}`;
    const maxZ = Math.max(0, ...get().chartNodes.map(n => n.zIndex));
    set(state => ({
      chartNodes: [...state.chartNodes, { ...node, id, zIndex: maxZ + 1 }],
      selectedNodeId: id,
    }));
  },
  
  updateChartNode: (id, updates) =>
    set(state => ({
      chartNodes: state.chartNodes.map(n => n.id === id ? { ...n, ...updates } : n),
    })),
  
  removeChartNode: (id) =>
    set(state => ({
      chartNodes: state.chartNodes.filter(n => n.id !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    })),
  
  duplicateChartNode: (id) => {
    const node = get().chartNodes.find(n => n.id === id);
    if (node) {
      const newId = `chart-${++nodeIdCounter}-${Date.now()}`;
      const maxZ = Math.max(0, ...get().chartNodes.map(n => n.zIndex));
      set(state => ({
        chartNodes: [...state.chartNodes, {
          ...node,
          id: newId,
          x: node.x + 30,
          y: node.y + 30,
          zIndex: maxZ + 1,
        }],
        selectedNodeId: newId,
      }));
    }
  },
  
  selectNode: (id) => {
    if (id) {
      const maxZ = Math.max(0, ...get().chartNodes.map(n => n.zIndex));
      set(state => ({
        selectedNodeId: id,
        chartNodes: state.chartNodes.map(n => n.id === id ? { ...n, zIndex: maxZ + 1 } : n),
      }));
    } else {
      set({ selectedNodeId: id });
    }
  },
  
  togglePresentationMode: () =>
    set(state => ({ isPresentationMode: !state.isPresentationMode, presentationIndex: 0 })),
  
  setPresentationIndex: (index) => set({ presentationIndex: index }),
  setAnimationProfile: (profile) => set({ animationProfile: profile }),
  setMouse: (x, y) => set({ mouseX: x, mouseY: y }),
}));
