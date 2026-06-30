import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useCanvasStore } from '../store/canvasStore';
import { useThemeStore } from '../store/themeStore';

const FORMULA_TEXTS = ['y=mx+b', 'σ²', 'Σ', '∫', 'Δx', 'μ', 'π', 'e^x', '∂f/∂x', 'lim', 'log₂', '√n', 'x²', 'cos θ', 'dx/dt'];
const MAX_SPRITES = 15;
const SPAWN_INTERVAL = 0.4;

interface FormulaSprite {
  mesh: THREE.Sprite;
  life: number;
  maxLife: number;
  velocity: THREE.Vector3;
  active: boolean;
}

export default function MouseTrail() {
  const groupRef = useRef<THREE.Group>(null!);
  const spritesRef = useRef<FormulaSprite[]>([]);
  const lastSpawnTime = useRef(0);
  const prevMousePos = useRef(new THREE.Vector2(0, 0));
  
  const { viewport } = useThree();
  const mouseX = useCanvasStore(s => s.mouseX);
  const mouseY = useCanvasStore(s => s.mouseY);
  const appPhase = useCanvasStore(s => s.appPhase);
  const colors = useThemeStore(s => s.colors);

  // Create canvas textures for formulas
  const textures = useMemo(() => {
    return FORMULA_TEXTS.map(text => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 64;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, 128, 64);
      ctx.font = '20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = colors.accent;
      ctx.globalAlpha = 0.8;
      ctx.fillText(text, 64, 32);
      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    });
  }, [colors.accent]);

  useFrame((state) => {
    if (appPhase !== 'hero') return;
    
    const time = state.clock.elapsedTime;
    const currentMouseX = (mouseX * viewport.width) / 2;
    const currentMouseY = (mouseY * viewport.height) / 2;
    
    // Check if mouse is moving
    const mouseDelta = Math.abs(currentMouseX - prevMousePos.current.x) + 
                       Math.abs(currentMouseY - prevMousePos.current.y);
    prevMousePos.current.set(currentMouseX, currentMouseY);
    
    // Spawn new sprites when mouse moves
    if (mouseDelta > 0.02 && time - lastSpawnTime.current > SPAWN_INTERVAL) {
      lastSpawnTime.current = time;
      
      // Find inactive sprite or create new one
      let sprite = spritesRef.current.find(s => !s.active);
      
      if (!sprite && spritesRef.current.length < MAX_SPRITES) {
        const textureIndex = Math.floor(Math.random() * textures.length);
        const spriteMaterial = new THREE.SpriteMaterial({
          map: textures[textureIndex],
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
        });
        const mesh = new THREE.Sprite(spriteMaterial);
        mesh.scale.set(0.8, 0.4, 1);
        groupRef.current.add(mesh);
        
        sprite = {
          mesh,
          life: 0,
          maxLife: 2.0 + Math.random() * 1.0,
          velocity: new THREE.Vector3(),
          active: false,
        };
        spritesRef.current.push(sprite);
      }
      
      if (sprite) {
        sprite.active = true;
        sprite.life = 0;
        sprite.maxLife = 2.0 + Math.random() * 1.0;
        sprite.mesh.position.set(
          currentMouseX + (Math.random() - 0.5) * 0.5,
          currentMouseY + (Math.random() - 0.5) * 0.5,
          0
        );
        sprite.velocity.set(
          (Math.random() - 0.5) * 0.3,
          Math.random() * 0.3 + 0.1,
          0
        );
        sprite.mesh.visible = true;
        
        // Randomize texture
        const textureIndex = Math.floor(Math.random() * textures.length);
        (sprite.mesh.material as THREE.SpriteMaterial).map = textures[textureIndex];
        (sprite.mesh.material as THREE.SpriteMaterial).needsUpdate = true;
      }
    }
    
    // Update all active sprites
    spritesRef.current.forEach(sprite => {
      if (!sprite.active) return;
      
      sprite.life += state.clock.getDelta() || 0.016;
      const progress = sprite.life / sprite.maxLife;
      
      if (progress >= 1) {
        sprite.active = false;
        sprite.mesh.visible = false;
        return;
      }
      
      // Float upward and fade
      sprite.mesh.position.add(sprite.velocity.clone().multiplyScalar(0.016));
      
      // Scale up then down
      const scale = progress < 0.2 
        ? progress / 0.2 
        : 1 - (progress - 0.2) / 0.8;
      sprite.mesh.scale.set(0.8 * scale, 0.4 * scale, 1);
      
      // Fade opacity
      (sprite.mesh.material as THREE.SpriteMaterial).opacity = 
        0.7 * (1 - progress * progress);
    });
  });

  return <group ref={groupRef} />;
}
