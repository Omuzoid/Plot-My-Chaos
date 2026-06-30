import { useThemeStore } from '../store/themeStore';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export default function PostProcessing() {
  const colors = useThemeStore(s => s.colors);

  return (
    <EffectComposer>
      <Bloom
        intensity={colors.bloomIntensity}
        luminanceThreshold={0.6}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <Vignette
        offset={0.2}
        darkness={0.8}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
