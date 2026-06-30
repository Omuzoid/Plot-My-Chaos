import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import ParticleUniverse from './ParticleUniverse';
import MouseTrail from './MouseTrail';
import PostProcessing from './PostProcessing';
import { useThemeStore } from '../store/themeStore';
import { useCanvasStore } from '../store/canvasStore';

function SceneContent() {
  const colors = useThemeStore(s => s.colors);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={colors.ambientIntensity} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />
      <pointLight position={[-10, -10, -5]} intensity={0.3} color={colors.accent} />

      {/* Fog */}
      <fog attach="fog" args={[colors.fogColor, 5, 25]} />

      {/* Main particle system */}
      <ParticleUniverse />

      {/* Mouse trail with floating formulas */}
      <MouseTrail />

      {/* Post-processing effects */}
      <PostProcessing />

      <Preload all />
    </>
  );
}

export default function Scene() {
  const setMouse = useCanvasStore(s => s.setMouse);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -(e.clientY / window.innerHeight) * 2 + 1;
    setMouse(x, y);
  };

  return (
    <div
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
      onPointerMove={handlePointerMove}
    >
      <Canvas
        camera={{
          position: [0, 0, 6],
          fov: 60,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
