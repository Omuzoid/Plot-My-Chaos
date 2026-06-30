import { create } from 'zustand';
import * as THREE from 'three';

export type ThemeName = 'apple' | 'blackboard' | 'cyberpunk' | 'manga' | 'darkAcademia' | 'paper' | 'neon' | 'ocean' | 'aurora' | 'minimal';

interface ThemeColors {
  // CSS variables
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentGlow: string;
  border: string;
  glassBg: string;
  glassBorder: string;
  // Three.js colors
  particleColor: string;
  bloomIntensity: number;
  fogColor: string;
  ambientIntensity: number;
}

const themes: Record<ThemeName, ThemeColors> = {
  apple: {
    bgPrimary: '#ffffff',
    bgSecondary: '#f5f5f7',
    bgTertiary: '#e8e8ed',
    textPrimary: '#1d1d1f',
    textSecondary: '#424245',
    textMuted: '#86868b',
    accent: '#0071e3',
    accentGlow: '#147ce5',
    border: 'rgba(0,0,0,0.08)',
    glassBg: 'rgba(255,255,255,0.72)',
    glassBorder: 'rgba(255,255,255,0.5)',
    particleColor: '#0071e3',
    bloomIntensity: 0.3,
    fogColor: '#f5f5f7',
    ambientIntensity: 0.8,
  },
  blackboard: {
    bgPrimary: '#1a2a1a',
    bgSecondary: '#243324',
    bgTertiary: '#2d3d2d',
    textPrimary: '#e8e0d0',
    textSecondary: '#c4b99a',
    textMuted: '#8a7e66',
    accent: '#f0e6c8',
    accentGlow: '#ffe4a0',
    border: 'rgba(240,230,200,0.12)',
    glassBg: 'rgba(26,42,26,0.85)',
    glassBorder: 'rgba(240,230,200,0.15)',
    particleColor: '#f0e6c8',
    bloomIntensity: 0.5,
    fogColor: '#1a2a1a',
    ambientIntensity: 0.4,
  },
  cyberpunk: {
    bgPrimary: '#0a0a0f',
    bgSecondary: '#12121a',
    bgTertiary: '#1a1a25',
    textPrimary: '#e0e0ff',
    textSecondary: '#a0a0cc',
    textMuted: '#606080',
    accent: '#ff007f',
    accentGlow: '#00f0ff',
    border: 'rgba(255,0,127,0.2)',
    glassBg: 'rgba(10,10,15,0.8)',
    glassBorder: 'rgba(0,240,255,0.15)',
    particleColor: '#ff007f',
    bloomIntensity: 1.2,
    fogColor: '#0a0a0f',
    ambientIntensity: 0.3,
  },
  manga: {
    bgPrimary: '#f5f0e8',
    bgSecondary: '#ebe5d8',
    bgTertiary: '#ddd5c5',
    textPrimary: '#1a1a1a',
    textSecondary: '#3a3a3a',
    textMuted: '#6a6a6a',
    accent: '#ff3333',
    accentGlow: '#ff6666',
    border: 'rgba(0,0,0,0.15)',
    glassBg: 'rgba(245,240,232,0.9)',
    glassBorder: 'rgba(0,0,0,0.12)',
    particleColor: '#1a1a1a',
    bloomIntensity: 0.1,
    fogColor: '#f5f0e8',
    ambientIntensity: 0.9,
  },
  darkAcademia: {
    bgPrimary: '#1c1410',
    bgSecondary: '#2a1f18',
    bgTertiary: '#362820',
    textPrimary: '#e8dcc8',
    textSecondary: '#c4a882',
    textMuted: '#8a7460',
    accent: '#d4a574',
    accentGlow: '#f0c896',
    border: 'rgba(212,165,116,0.15)',
    glassBg: 'rgba(28,20,16,0.85)',
    glassBorder: 'rgba(212,165,116,0.12)',
    particleColor: '#d4a574',
    bloomIntensity: 0.6,
    fogColor: '#1c1410',
    ambientIntensity: 0.35,
  },
  paper: {
    bgPrimary: '#faf8f5',
    bgSecondary: '#f0ece5',
    bgTertiary: '#e5dfd5',
    textPrimary: '#2c2c2c',
    textSecondary: '#555555',
    textMuted: '#888888',
    accent: '#c44536',
    accentGlow: '#e05545',
    border: 'rgba(0,0,0,0.06)',
    glassBg: 'rgba(250,248,245,0.85)',
    glassBorder: 'rgba(0,0,0,0.06)',
    particleColor: '#c44536',
    bloomIntensity: 0.2,
    fogColor: '#faf8f5',
    ambientIntensity: 0.85,
  },
  neon: {
    bgPrimary: '#0d001a',
    bgSecondary: '#150028',
    bgTertiary: '#1d0035',
    textPrimary: '#e0e0ff',
    textSecondary: '#b0b0dd',
    textMuted: '#7070aa',
    accent: '#39ff14',
    accentGlow: '#b026ff',
    border: 'rgba(57,255,20,0.2)',
    glassBg: 'rgba(13,0,26,0.85)',
    glassBorder: 'rgba(176,38,255,0.2)',
    particleColor: '#39ff14',
    bloomIntensity: 1.5,
    fogColor: '#0d001a',
    ambientIntensity: 0.25,
  },
  ocean: {
    bgPrimary: '#0a1628',
    bgSecondary: '#0f1f38',
    bgTertiary: '#152848',
    textPrimary: '#c8dff0',
    textSecondary: '#8bb0cc',
    textMuted: '#4e7a96',
    accent: '#00b4d8',
    accentGlow: '#48cae4',
    border: 'rgba(0,180,216,0.15)',
    glassBg: 'rgba(10,22,40,0.85)',
    glassBorder: 'rgba(0,180,216,0.12)',
    particleColor: '#00b4d8',
    bloomIntensity: 0.7,
    fogColor: '#0a1628',
    ambientIntensity: 0.4,
  },
  aurora: {
    bgPrimary: '#0a0e1a',
    bgSecondary: '#101828',
    bgTertiary: '#162035',
    textPrimary: '#d0e8f0',
    textSecondary: '#90b8cc',
    textMuted: '#507888',
    accent: '#5de4c7',
    accentGlow: '#89ddff',
    border: 'rgba(93,228,199,0.15)',
    glassBg: 'rgba(10,14,26,0.85)',
    glassBorder: 'rgba(93,228,199,0.12)',
    particleColor: '#5de4c7',
    bloomIntensity: 0.8,
    fogColor: '#0a0e1a',
    ambientIntensity: 0.35,
  },
  minimal: {
    bgPrimary: '#fafafa',
    bgSecondary: '#f0f0f0',
    bgTertiary: '#e5e5e5',
    textPrimary: '#171717',
    textSecondary: '#404040',
    textMuted: '#737373',
    accent: '#171717',
    accentGlow: '#404040',
    border: 'rgba(0,0,0,0.06)',
    glassBg: 'rgba(250,250,250,0.85)',
    glassBorder: 'rgba(0,0,0,0.06)',
    particleColor: '#171717',
    bloomIntensity: 0.15,
    fogColor: '#fafafa',
    ambientIntensity: 0.9,
  },
};

interface ThemeState {
  activeTheme: ThemeName;
  colors: ThemeColors;
  setTheme: (theme: ThemeName) => void;
  getThreeColor: (key: 'particleColor' | 'fogColor') => THREE.Color;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  activeTheme: 'cyberpunk',
  colors: themes.cyberpunk,
  setTheme: (theme) => {
    const colors = themes[theme];
    // Apply CSS variables to document root
    const root = document.documentElement;
    root.style.setProperty('--bg-primary', colors.bgPrimary);
    root.style.setProperty('--bg-secondary', colors.bgSecondary);
    root.style.setProperty('--bg-tertiary', colors.bgTertiary);
    root.style.setProperty('--text-primary', colors.textPrimary);
    root.style.setProperty('--text-secondary', colors.textSecondary);
    root.style.setProperty('--text-muted', colors.textMuted);
    root.style.setProperty('--accent', colors.accent);
    root.style.setProperty('--accent-glow', colors.accentGlow);
    root.style.setProperty('--border', colors.border);
    root.style.setProperty('--glass-bg', colors.glassBg);
    root.style.setProperty('--glass-border', colors.glassBorder);
    set({ activeTheme: theme, colors });
  },
  getThreeColor: (key) => new THREE.Color(get().colors[key]),
}));

export { themes };
export type { ThemeColors };
