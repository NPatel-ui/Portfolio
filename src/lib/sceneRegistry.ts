import { gsap } from './gsap';

export const EASE = {
  enter: 'power3.out',
  camera: 'power3.inOut',
  return: 'expo.out',
  ui: 'power2.out',
} as const;

export function createSceneTransition(
  inEl: HTMLElement,
  outEl: HTMLElement | null,
  reducedMotion: boolean,
  onComplete: () => void
): gsap.core.Timeline | null {
  if (!outEl || reducedMotion) {
    if (outEl) gsap.set(outEl, { opacity: 0 });
    gsap.set(inEl, { clearProps: 'opacity,transform' });
    onComplete();
    return null;
  }

  const tl = gsap.timeline({ onComplete });
  tl.fromTo(
    outEl,
    { opacity: 1, y: 0, scale: 1 },
    { opacity: 0, y: -8, scale: 0.99, duration: 0.36, ease: EASE.ui },
    0
  ).fromTo(
    inEl,
    { opacity: 0, y: 10, scale: 1.01 },
    { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: EASE.enter },
    0.14
  );

  return tl;
}
