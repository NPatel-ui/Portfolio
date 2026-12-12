import { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

interface LenisContextValue {
  attachScroller: (wrapper: HTMLElement, content: HTMLElement) => void;
  detachScroller: () => void;
  scrollTo: (target: number) => void;
}

const LenisContext = createContext<LenisContextValue>({
  attachScroller: () => {},
  detachScroller: () => {},
  scrollTo: () => {},
});

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const tickRef = useRef<((time: number) => void) | null>(null);

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
    return () => {
      if (tickRef.current) {
        gsap.ticker.remove(tickRef.current);
        tickRef.current = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const detachScroller = useCallback(() => {
    if (tickRef.current) {
      gsap.ticker.remove(tickRef.current);
      tickRef.current = null;
    }
    if (lenisRef.current) {
      lenisRef.current.destroy();
      lenisRef.current = null;
    }
  }, []);

  const attachScroller = useCallback(
    (wrapper: HTMLElement, content: HTMLElement) => {
      detachScroller();
      const lenis = new Lenis({
        wrapper,
        content,
        duration: 1.0,
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      lenisRef.current = lenis;
      tickRef.current = tick;
    },
    [detachScroller]
  );

  const scrollTo = useCallback((target: number) => {
    lenisRef.current?.scrollTo(target, { immediate: false });
  }, []);

  return (
    <LenisContext.Provider value={{ attachScroller, detachScroller, scrollTo }}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}
