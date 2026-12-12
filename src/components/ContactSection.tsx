import { useEffect, useRef } from 'react';
import { Draggable, gsap } from '../lib/gsap';
import { EASE } from '../lib/sceneRegistry';
import { OWNER } from '../data/portfolio';

interface ContactSectionProps {
  prefersReducedMotion: boolean;
  onOpenResume: () => void;
}

const STORAGE_KEY = 'contact-mat-positions-v1';

export function ContactSection({ prefersReducedMotion, onOpenResume }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const topZRef = useRef(20);

  useEffect(() => {
    const board = boardRef.current;
    const sec = sectionRef.current;
    if (!board || !sec) return;

    let saved: Record<number, { x: number; y: number }> = {};
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}

    const savePos = (idx: number, x: number, y: number) => {
      saved[idx] = { x, y };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {}
    };

    const ctx = gsap.context(() => {
      const items = itemRefs.current.filter(Boolean) as HTMLDivElement[];

      items.forEach((el, idx) => {
        if (saved[idx]) {
          gsap.set(el, { x: saved[idx].x, y: saved[idx].y });
        }
      });

      if (prefersReducedMotion) {
        gsap.set(items, { scale: 1, opacity: 1 });
      } else {
        gsap.from(items, {
          scale: 0.9,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: EASE.enter,
        });
      }

      items.forEach((el, idx) => {
        let lastX = 0;
        let lastY = 0;
        let vx = 0;
        let vy = 0;

        Draggable.create(el, {
          type: 'x,y',
          bounds: board,
          edgeResistance: 0.65,
          onPress() {
            topZRef.current += 1;
            el.style.zIndex = String(topZRef.current);
            lastX = this.x;
            lastY = this.y;
            vx = 0;
            vy = 0;
            gsap.to(el, { scale: 1.04, duration: 0.14, ease: EASE.ui, overwrite: 'auto' });
          },
          onDrag() {
            vx = this.x - lastX;
            vy = this.y - lastY;
            lastX = this.x;
            lastY = this.y;
          },
          onRelease() {
            const targetX = this.x + Math.max(-48, Math.min(48, vx * 3.5));
            const targetY = this.y + Math.max(-48, Math.min(48, vy * 3.5));
            gsap.to(el, {
              x: targetX,
              y: targetY,
              scale: 1,
              duration: 0.35,
              ease: EASE.return,
              overwrite: 'auto',
              onUpdate: () => {
                // Keep within board bounds
                const d = Draggable.get(el);
                d?.applyBounds(board);
              },
              onComplete: () => {
                const d = Draggable.get(el);
                if (d) savePos(idx, d.x, d.y);
              },
            });
          },
        });
      });
    }, sec);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-label="Contact"
      className="w-full h-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10 flex flex-col lg:flex-row items-center justify-start lg:justify-center gap-8 lg:gap-12 overflow-y-auto no-scrollbar"
    >
      {/* Left: Copy & Accessible Links */}
      <div className="w-full lg:w-[42%] space-y-5">
        <p className="font-mono-label text-[11px] text-[#FFB45A]">CONTACT</p>

        <h2 className="font-display font-bold text-4xl sm:text-5xl leading-[1.02] text-white">
          Let&apos;s{' '}
          <span className="font-serif-accent font-normal text-[#FFB45A]">talk.</span>
        </h2>

        <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-[46ch]">
          Move things around the desk mat, open the résumé, grab a card, or reach me directly below.
        </p>

        <div className="space-y-1 pt-2 border-t border-white/10">
          <a
            href={`mailto:${OWNER.email}`}
            className="group min-h-[44px] flex items-center justify-between py-2 border-b border-white/10 hover:border-[#FFB45A]/60 transition-colors"
          >
            <span className="font-mono-label text-[11px] text-white/50 group-hover:text-[#FFB45A]">
              EMAIL
            </span>
            <span className="text-sm text-[#F3E9DC] group-hover:text-white">
              {OWNER.email} ↗
            </span>
          </a>

          <a
            href={OWNER.linkedin}
            target="_blank"
            rel="noreferrer"
            className="group min-h-[44px] flex items-center justify-between py-2 border-b border-white/10 hover:border-[#FFB45A]/60 transition-colors"
          >
            <span className="font-mono-label text-[11px] text-white/50 group-hover:text-[#FFB45A]">
              LINKEDIN
            </span>
            <span className="text-sm text-[#F3E9DC] group-hover:text-white">
              /in/nitya-patel-364363319 ↗
            </span>
          </a>

          <a
            href={OWNER.github}
            target="_blank"
            rel="noreferrer"
            className="group min-h-[44px] flex items-center justify-between py-2 border-b border-white/10 hover:border-[#FFB45A]/60 transition-colors"
          >
            <span className="font-mono-label text-[11px] text-white/50 group-hover:text-[#FFB45A]">
              GITHUB
            </span>
            <span className="text-sm text-[#F3E9DC] group-hover:text-white">
              github.com/NPatel-ui ↗
            </span>
          </a>
        </div>
      </div>

      {/* Right: Curvy Leather-textured Desk-Mat Panel */}
      <div className="w-full lg:w-[58%]">
        <div
          ref={boardRef}
          className="relative w-full h-[360px] sm:h-[420px] rounded-[var(--r-xl)] border border-white/10 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.06),var(--shadow-x)_var(--shadow-y)_28px_rgba(0,0,0,0.55)] select-none"
          style={{
            background:
              'radial-gradient(circle at 28% 22%, #31231B 0%, #1C1410 62%, #110C0A 100%)',
          }}
        >
          {/* Pre-rendered 256x256 leather grain tile */}
          <div aria-hidden="true" className="absolute inset-0 film-grain-tile pointer-events-none" />

          <span className="absolute top-5 left-6 font-mono-label text-[10px] text-white/35 pointer-events-none">
            DESK MAT · DRAG OBJECTS
          </span>

          {/* 1. Mini Cloth Booklet */}
          <div
            ref={(el) => {
              itemRefs.current[0] = el;
            }}
            style={{ touchAction: 'none', transform: 'rotate(-6deg)' }}
            className="group absolute top-12 left-5 sm:left-10 w-28 sm:w-32 h-36 sm:h-40 book-cover-radius mat-cloth-burgundy gold-foil-frame p-3.5 cursor-grab active:cursor-grabbing flex flex-col justify-between"
          >
            <span className="font-mono-label text-[8px] text-[#FFB45A]">FIELD NOTES</span>
            <span className="font-display font-bold text-sm text-[#F3E9DC]">ML + React</span>
            <button
              type="button"
              onClick={onOpenResume}
              className="min-h-[32px] text-left font-mono text-[9px] text-[#FFB45A] underline"
            >
              Open Résumé
            </button>
          </div>

          {/* 2. Paper Polaroid */}
          <div
            ref={(el) => {
              itemRefs.current[1] = el;
            }}
            style={{ touchAction: 'none', transform: 'rotate(7deg)' }}
            className="absolute top-10 right-5 sm:right-12 w-28 sm:w-32 mat-paper p-2 pb-4 rounded-[var(--r-sm)] shadow-[8px_12px_24px_rgba(0,0,0,0.52)] cursor-grab active:cursor-grabbing"
          >
            <div className="w-full h-20 sm:h-24 rounded-[8px] bg-[#0B1330] flex items-center justify-center font-mono text-[10px] text-[#FFB45A]">
              Nagpur, IN
            </div>
            <p className="mt-1.5 font-mono text-[9px] text-neutral-800 text-center tabular-nums">
              9.33 CGPA · B.Sc IT
            </p>
          </div>

          {/* 3. Round Badge */}
          <div
            ref={(el) => {
              itemRefs.current[2] = el;
            }}
            style={{ touchAction: 'none' }}
            className="absolute top-36 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full bg-[#12141B] border border-[#FFB45A] shadow-[8px_12px_22px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center text-center cursor-grab active:cursor-grabbing"
          >
            <span className="font-mono-label text-[8px] text-[#FFB45A]">CLAUDE</span>
            <span className="font-display font-bold text-xs text-white">MCP</span>
          </div>

          {/* 4. Blue "in" LinkedIn Stamp */}
          <div
            ref={(el) => {
              itemRefs.current[3] = el;
            }}
            style={{ touchAction: 'none', transform: 'rotate(-8deg)' }}
            className="absolute bottom-10 left-6 sm:left-16 w-20 h-20 rounded-[var(--r-md)] bg-[#0A66C2] border border-white/20 shadow-[8px_12px_22px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
          >
            <span className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-none">
              in
            </span>
            <a
              href={OWNER.linkedin}
              target="_blank"
              rel="noreferrer"
              className="mt-1 font-mono text-[8px] text-white/95 underline"
            >
              Connect
            </a>
          </div>

          {/* 5. Glass Business Card */}
          <div
            ref={(el) => {
              itemRefs.current[4] = el;
            }}
            style={{ touchAction: 'none', transform: 'rotate(-3deg)' }}
            className="absolute bottom-8 right-5 sm:right-12 w-44 sm:w-52 rounded-[var(--r-md)] mat-glass-screen p-3.5 cursor-grab active:cursor-grabbing space-y-1"
          >
            <p className="font-display font-bold text-sm text-white">{OWNER.name}</p>
            <p className="font-mono text-[9px] text-[#FFB45A]">{OWNER.role}</p>
            <p className="font-mono text-[9px] text-white/60 truncate">{OWNER.email}</p>
          </div>

          {/* 6. Yellow Sticky */}
          <div
            ref={(el) => {
              itemRefs.current[5] = el;
            }}
            style={{ touchAction: 'none', transform: 'rotate(5deg)' }}
            className="hidden sm:block absolute bottom-28 right-36 w-28 h-28 rounded-[var(--r-sm)] bg-[#F3D66B] text-[#07080D] p-3 shadow-[8px_12px_22px_rgba(0,0,0,0.48)] cursor-grab active:cursor-grabbing font-mono text-[10px] leading-snug"
          >
            Open to AI/ML &amp; Frontend roles!
          </div>
        </div>
      </div>
    </section>
  );
}
