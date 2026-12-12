import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { OWNER } from '../data/portfolio';
import { SignatureLogo } from './Header';

interface ResumeBook3DProps {
  prefersReducedMotion: boolean;
  forcedOpen?: boolean;
  onOpenPdfViewer: () => void;
}

export function ResumeBook3D({
  prefersReducedMotion,
  forcedOpen,
  onOpenPdfViewer,
}: ResumeBook3DProps) {
  const coverRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const effectiveOpen = forcedOpen !== undefined ? forcedOpen : isOpen;

  useEffect(() => {
    const cover = coverRef.current;
    if (!cover) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(cover, { rotateY: effectiveOpen ? -165 : 0 });
        return;
      }
      gsap.to(cover, {
        rotateY: effectiveOpen ? -165 : 0,
        duration: effectiveOpen ? 0.85 : 0.55,
        ease: 'power3.inOut',
      });
    }, cover);

    return () => ctx.revert();
  }, [effectiveOpen, prefersReducedMotion]);

  return (
    <section
      id="resume-book"
      aria-label="Résumé book"
      className="w-full h-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10 flex flex-col items-center justify-center text-center gap-6 sm:gap-8 overflow-hidden"
    >
      <div className="space-y-2 max-w-xl">
        <p className="font-mono-label text-[11px] text-[#FFB45A]">CURRICULUM VITAE</p>
        <h2 className="font-display font-bold text-3xl sm:text-5xl text-white">
          The <span className="font-serif-accent font-normal text-[#FFB45A]">résumé</span> edition.
        </h2>
        <p className="text-sm text-white/60">
          Open the navy hardcover for a quick summary or launch the full PDF viewer.
        </p>
      </div>

      <div className="book-perspective relative py-2">
        <div
          aria-hidden="true"
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[250px] sm:w-[310px] h-9 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, transparent 72%)',
          }}
        />

        <div
          className={`relative w-[248px] sm:w-[320px] h-[320px] sm:h-[400px] preserve-3d cursor-pointer select-none ${
            effectiveOpen ? 'sm:translate-x-[16%]' : ''
          }`}
          style={{
            transform: effectiveOpen
              ? 'rotateX(5deg) rotateY(-6deg)'
              : 'rotateX(6deg) rotateY(-18deg)',
            transition: prefersReducedMotion
              ? 'none'
              : 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          onClick={() => setIsOpen((o) => !o)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 36) setIsOpen(dx < 0);
            touchStartX.current = null;
          }}
          role="button"
          tabIndex={0}
          aria-label={effectiveOpen ? 'Close résumé book' : 'Open résumé book'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsOpen((o) => !o);
            }
          }}
        >
          {/* Page-edge stack */}
          <div
            aria-hidden="true"
            className="absolute inset-y-2 right-0 w-5 bg-gradient-to-r from-[#E6DAC7] via-[#D8C8B0] to-[#C2B198] rounded-r-sm"
            style={{ transform: 'rotateY(90deg) translateZ(10px)' }}
          />

          {/* 24px Spine */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-6 mat-cloth-navy border-r border-black/35"
            style={{ transform: 'rotateY(-90deg) translateZ(12px)' }}
          />

          {/* Cream inner résumé page */}
          <div
            className="absolute inset-0 book-cover-radius mat-paper p-5 sm:p-6 text-left border border-[#D4C4AE] flex flex-col justify-between"
            style={{ transform: 'translateZ(2px)' }}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-black/10 pb-2">
                <span className="font-mono-label text-[10px] text-[#0B1330]">
                  {OWNER.name}
                </span>
                <span className="font-mono text-[10px] text-black/50 tabular-nums">2026</span>
              </div>

              <p className="font-semibold text-xs text-[#0B1330]">
                {OWNER.experience.role} · {OWNER.experience.company}
              </p>

              <ul className="space-y-1.5 text-[11px] sm:text-xs text-[#1D1916] list-disc pl-4 leading-snug">
                <li>ChurnSense AI: 79.38% accuracy, 0.8530 ROC-AUC (MLPClassifier).</li>
                <li>AQI Forecaster: 17.08 MAE (Test B), FastAPI prediction service.</li>
                <li>Frontend Intern building React.js &amp; TypeScript interfaces.</li>
                <li>B.Sc IT (9.33 CGPA) · Anthropic Claude API &amp; MCP certified.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPdfViewer();
              }}
              className="w-full min-h-[44px] py-2 rounded-full bg-[#0B1330] hover:bg-[#101C4A] text-[#F3E9DC] font-mono-label text-[10px] transition-colors"
            >
              Open Full Résumé PDF ↗
            </button>
          </div>

          {/* Front Navy Hardcover */}
          <div
            ref={coverRef}
            className="absolute inset-0 preserve-3d origin-left book-cover-radius"
            style={{ transform: 'translateZ(10px)' }}
          >
            <div className="absolute inset-0 backface-hidden book-cover-radius mat-cloth-navy p-[12px] flex flex-col justify-between">
              <div className="w-full h-full gold-foil-frame rounded-[4px_10px_10px_4px] p-5 flex flex-col justify-between text-left">
                <SignatureLogo className="h-6 w-auto text-[#FFB45A]" />

                <div className="space-y-2 my-auto">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">
                    {OWNER.name}
                  </h3>
                  <p className="font-serif-accent text-lg text-[#FFB45A]">{OWNER.role}</p>
                  <p className="font-mono text-[9px] text-white/60 pt-2">
                    Python · FastAPI · React · MCP
                  </p>
                </div>

                <p className="font-mono-label text-[9px] text-white/55">
                  (click or swipe to open)
                </p>
              </div>
            </div>

            <div
              className="absolute inset-0 backface-hidden book-cover-inner-radius bg-[#080F29] p-6 flex items-end"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <span className="font-mono-label text-[9px] text-[#FFB45A]/70">{OWNER.city}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#12141B] border border-white/15 hover:border-[#FFB45A] font-mono-label text-[11px] text-white transition-colors"
        >
          {effectiveOpen ? 'Close cover' : 'Open cover'}
        </button>
        <button
          type="button"
          onClick={onOpenPdfViewer}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#F28C28] hover:bg-[#FFB45A] font-mono-label text-[11px] text-[#07080D] font-semibold transition-colors"
        >
          View Full Résumé PDF
        </button>
      </div>
    </section>
  );
}
