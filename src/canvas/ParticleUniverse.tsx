import { useRef, useMemo, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useThemeStore } from '../store/themeStore';
import { useCanvasStore } from '../store/canvasStore';
import { useDataStore } from '../store/dataStore';
import vertexShader from './shaders/particleVertex.glsl';
import fragmentShader from './shaders/particleFragment.glsl';

const PARTICLE_COUNT = 5000;

// Shape generators - return Float32Array of xyz positions
function generateSphere(count: number, radius: number = 3): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * Math.cbrt(Math.random());
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

function generateBarGrid(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const cols = 10;
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const height = Math.random() * 3 + 0.5;
    const t = (i % rows) / rows;
    positions[i * 3] = (col - cols / 2) * 0.5;
    positions[i * 3 + 1] = t * height - 1.5;
    positions[i * 3 + 2] = (row / rows) * 0.2 - 0.1;
  }
  return positions;
}

function generatePieRing(count: number, radius: number = 2.5): Float32Array {
  const positions = new Float32Array(count * 3);
  const segments = 6;
  for (let i = 0; i < count; i++) {
    const segment = i % segments;
    const angle = (segment / segments) * Math.PI * 2 + (Math.random() * Math.PI * 2) / segments;
    const r = radius * (0.3 + Math.random() * 0.7);
    const spread = Math.random() * 0.3;
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = Math.sin(angle) * r;
    positions[i * 3 + 2] = spread - 0.15;
  }
  return positions;
}

function generateScatterCloud(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 6;
    const y = x * 0.5 + (Math.random() - 0.5) * 2;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  return positions;
}

function generateWave(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const x = (t - 0.5) * 8;
    const y = Math.sin(t * Math.PI * 4) * 1.5 + (Math.random() - 0.5) * 0.3;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
  }
  return positions;
}

function generateHeatmapGrid(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const gridSize = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) {
    const x = (i % gridSize) / gridSize * 5 - 2.5;
    const y = Math.floor(i / gridSize) / gridSize * 5 - 2.5;
    const z = Math.random() * 0.5;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
}

const SHAPE_MAP: Record<string, (count: number) => Float32Array> = {
  bar: generateBarGrid,
  horizontalBar: generateBarGrid,
  stackedBar: generateBarGrid,
  line: generateWave,
  area: generateWave,
  stackedArea: generateWave,
  pie: generatePieRing,
  donut: generatePieRing,
  sunburst: generatePieRing,
  scatter: generateScatterCloud,
  bubble: generateScatterCloud,
  heatmap: generateHeatmapGrid,
  treemap: generateHeatmapGrid,
  radar: generatePieRing,
  polar: generatePieRing,
  default: generateSphere,
};

export default function ParticleUniverse() {
  const pointsRef = useRef<THREE.Points>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);
  const morphProgress = useRef(0);
  const currentShape = useRef('default');
  const mousePos = useRef(new THREE.Vector3(0, 0, 0));
  
  const { viewport } = useThree();
  const activeTheme = useThemeStore(s => s.activeTheme);
  const colors = useThemeStore(s => s.colors);
  const activeChartType = useDataStore(s => s.activeChartType);
  const mouseX = useCanvasStore(s => s.mouseX);
  const mouseY = useCanvasStore(s => s.mouseY);
  const appPhase = useCanvasStore(s => s.appPhase);

  // Generate initial positions and attributes
  const { positions, randoms, particleColors, targets } = useMemo(() => {
    const positions = generateSphere(PARTICLE_COUNT);
    const randoms = new Float32Array(PARTICLE_COUNT);
    const particleColors = new Float32Array(PARTICLE_COUNT * 3);
    const targets = generateSphere(PARTICLE_COUNT);
    
    const color = new THREE.Color(colors.particleColor);
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      randoms[i] = Math.random();
      // Slight color variation
      const hsl = { h: 0, s: 0, l: 0 };
      color.getHSL(hsl);
      const variedColor = new THREE.Color().setHSL(
        hsl.h + (Math.random() - 0.5) * 0.1,
        hsl.s * (0.7 + Math.random() * 0.3),
        hsl.l * (0.6 + Math.random() * 0.4)
      );
      particleColors[i * 3] = variedColor.r;
      particleColors[i * 3 + 1] = variedColor.g;
      particleColors[i * 3 + 2] = variedColor.b;
    }
    
    return { positions, randoms, particleColors, targets };
  }, []);

  // Update colors when theme changes
  const updateColors = useCallback(() => {
    if (!pointsRef.current) return;
    const geometry = pointsRef.current.geometry;
    const colorAttr = geometry.getAttribute('aColor') as THREE.BufferAttribute;
    if (!colorAttr) return;
    
    const color = new THREE.Color(colors.particleColor);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const hsl = { h: 0, s: 0, l: 0 };
      color.getHSL(hsl);
      const variedColor = new THREE.Color().setHSL(
        hsl.h + (Math.random() - 0.5) * 0.1,
        hsl.s * (0.7 + Math.random() * 0.3),
        hsl.l * (0.6 + Math.random() * 0.4)
      );
      colorAttr.array[i * 3] = variedColor.r;
      colorAttr.array[i * 3 + 1] = variedColor.g;
      colorAttr.array[i * 3 + 2] = variedColor.b;
    }
    colorAttr.needsUpdate = true;
  }, [colors.particleColor]);

  // Handle shape morphing when chart type changes
  const updateTargetShape = useCallback(() => {
    if (!pointsRef.current) return;
    const geometry = pointsRef.current.geometry;
    const targetAttr = geometry.getAttribute('aTarget') as THREE.BufferAttribute;
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    if (!targetAttr || !posAttr) return;
    
    // Copy current interpolated positions to base positions
    // (This preserves the current visual state before morphing to new target)
    const shapeFn = SHAPE_MAP[activeChartType] || SHAPE_MAP.default;
    const newTargets = shapeFn(PARTICLE_COUNT);
    
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      targetAttr.array[i] = newTargets[i];
    }
    targetAttr.needsUpdate = true;
    morphProgress.current = 0;
    currentShape.current = activeChartType;
  }, [activeChartType]);

  // Uniforms
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMorphProgress: { value: 0 },
    uMousePosition: { value: new THREE.Vector3(0, 0, 0) },
    uMouseRadius: { value: 1.5 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uSize: { value: 40.0 },
    uOpacity: { value: 1.0 },
  }), []);

  // Animation loop
  useFrame((state, delta) => {
    if (!materialRef.current) return;

    // Update time
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    
    // Morph progress (animate from 0 to 1 over ~1.2s)
    if (morphProgress.current < 1) {
      morphProgress.current = Math.min(1, morphProgress.current + delta / 1.2);
      materialRef.current.uniforms.uMorphProgress.value = morphProgress.current;
    }
    
    // Mouse position lerp
    const targetMouseX = (mouseX * viewport.width) / 2;
    const targetMouseY = (mouseY * viewport.height) / 2;
    mousePos.current.x += (targetMouseX - mousePos.current.x) * 0.05;
    mousePos.current.y += (targetMouseY - mousePos.current.y) * 0.05;
    materialRef.current.uniforms.uMousePosition.value.copy(mousePos.current);
    
    // Opacity based on app phase
    const targetOpacity = appPhase === 'dashboard' ? 0.3 : 1.0;
    const currentOpacity = materialRef.current.uniforms.uOpacity.value;
    materialRef.current.uniforms.uOpacity.value += (targetOpacity - currentOpacity) * 0.05;
    
    // Check if chart type changed
    if (currentShape.current !== activeChartType) {
      updateTargetShape();
    }
  });

  // Update colors when theme changes
  useMemo(() => {
    updateColors();
  }, [activeTheme, updateColors]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aTarget"
          args={[targets, 3]}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          args={[randoms, 1]}
        />
        <bufferAttribute
          attach="attributes-aColor"
          args={[particleColors, 3]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
