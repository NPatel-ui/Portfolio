import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { OWNER } from '../data/portfolio';

export type NavTarget = 'home' | 'work' | 'projects' | 'journey' | 'contact' | 'resume';

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (target: NavTarget) => void;
  prefersReducedMotion: boolean;
}

const MENU_ITEMS: { id: NavTarget; label: string; hint: string }[] = [
  { id: 'home', label: 'Home', hint: '00' },
  { id: 'work', label: 'Work', hint: '01' },
  { id: 'projects', label: 'Projects', hint: '02' },
  { id: 'journey', label: 'Journey', hint: '03' },
  { id: 'contact', label: 'Contact', hint: '04' },
  { id: 'resume', label: 'Résumé', hint: '05' },
];

export function MenuOverlay({
  isOpen,
  onClose,
  onNavigate,
  prefersReducedMotion,
}: MenuOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    closeBtnRef.current?.focus();

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(backdropRef.current, { autoAlpha: 1 });
        gsap.set(panelRef.current, { x: 0, autoAlpha: 1 });
        gsap.set(itemsRef.current.filter(Boolean), { x: 0, autoAlpha: 1 });
        return;
      }

      gsap.fromTo(
        backdropRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }
      );
      gsap.fromTo(
        panelRef.current,
        { x: 40, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }
      );
      gsap.fromTo(
        itemsRef.current.filter(Boolean),
        { x: 18, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.4, stagger: 0.05, delay: 0.06, ease: 'power3.out' }
      );
    });

    return () => {
      window.removeEventListener('keydown', handleKey);
      ctx.revert();
    };
  }, [isOpen, onClose, prefersReducedMotion]);

  const handleClose = () => {
    if (prefersReducedMotion || !panelRef.current || !backdropRef.current) {
      onClose();
      return;
    }
    gsap.to(panelRef.current, {
      x: 32,
      autoAlpha: 0,
      duration: 0.3,
      ease: 'power2.in',
    });
    gsap.to(backdropRef.current, {
      autoAlpha: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: onClose,
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-[#07080D]/80"
      />

      <nav
        ref={panelRef}
        className="relative z-10 w-full max-w-sm h-full mat-glass-screen rounded-[var(--r-xl)] p-7 sm:p-10 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono-label text-[11px] text-[#FFB45A]">NAVIGATION</span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            className="min-h-[44px] min-w-[44px] font-mono-label text-xs text-white/75 hover:text-white px-3 rounded-full"
          >
            Close ✕
          </button>
        </div>

        <ul className="space-y-2 my-auto">
          {MENU_ITEMS.map((item, idx) => (
            <li key={item.id}>
              <button
                ref={(el) => {
                  itemsRef.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  handleClose();
                }}
                className="group w-full min-h-[48px] flex items-baseline justify-between py-2 text-left border-b border-white/[0.07] hover:border-[#FFB45A]/50 transition-colors"
              >
                <span className="font-display text-3xl sm:text-4xl font-semibold text-white group-hover:text-[#FFB45A] transition-colors">
                  {item.label}
                </span>
                <span className="font-mono-label text-[11px] text-white/40 group-hover:text-[#FFB45A]">
                  {item.hint}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="pt-5 border-t border-white/10 space-y-1.5">
          <p className="font-mono-label text-[10px] text-white/45">
            {OWNER.name} · {OWNER.role}
          </p>
          <p className="text-xs text-white/60">
            {OWNER.city} · Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px]">Esc</kbd> to close
          </p>
        </div>
      </nav>
    </div>
  );
}
