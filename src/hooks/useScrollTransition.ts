import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCanvasStore } from '../store/canvasStore';

gsap.registerPlugin(ScrollTrigger);

export function useScrollTransition() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const setScrollProgress = useCanvasStore(s => s.setScrollProgress);
  const setAppPhase = useCanvasStore(s => s.setAppPhase);
  
  useEffect(() => {
    if (!scrollContainerRef.current) return;
    
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: scrollContainerRef.current,
        start: 'top top',
        end: '+=100%',
        scrub: 1,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
          
          if (self.progress > 0.1 && self.progress < 0.9) {
            setAppPhase('transitioning');
          } else if (self.progress >= 0.9) {
            setAppPhase('dashboard');
          } else {
            setAppPhase('hero');
          }
        },
      });
    });
    
    return () => ctx.revert();
  }, [setScrollProgress, setAppPhase]);
  
  return scrollContainerRef;
}
