import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { OWNER, SKILLS_BOOK_PAGES } from '../data/portfolio';
import { SignatureLogo } from './Header';

interface SkillsBook3DProps {
  prefersReducedMotion: boolean;
  forcedOpen?: boolean;
  forcedPageFlipped?: boolean;
}

export function SkillsBook3D({
  prefersReducedMotion,
  forcedOpen,
  forcedPageFlipped,
}: SkillsBook3DProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<HTMLDivElement>(null);
  const pageShadowRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isPageFlipped, setIsPageFlipped] = useState(false);
  const [showBackCover, setShowBackCover] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const effectiveOpen = forcedOpen !== undefined ? forcedOpen : isOpen;
  const effectiveFlipped = forcedPageFlipped !== undefined ? forcedPageFlipped : isPageFlipped;

  // Open / close cover (-165deg around spine, 0.9s power3.inOut)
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
        duration: 0.9,
        ease: 'power3.inOut',
      });
    }, cover);

    return () => ctx.revert();
  }, [effectiveOpen, prefersReducedMotion]);

  // Page flip (0 -> -180deg, 0.7s, moving shadow + slight skewY curl at midpoint)
  useEffect(() => {
    const page = pageFlipRef.current;
    const shadow = pageShadowRef.current;
    if (!page) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(page, { rotateY: effectiveFlipped ? -180 : 0, skewY: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.to(page, {
        rotateY: effectiveFlipped ? -180 : 0,
        duration: 0.7,
        ease: 'power2.inOut',
      })
        .to(
          page,
          {
            skewY: effectiveFlipped ? -3.5 : 3.5,
            duration: 0.35,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut',
          },
          0
        );

      if (shadow) {
        tl.to(
          shadow,
          {
            opacity: effectiveFlipped ? 0.38 : 0.1,
            duration: 0.35,
            yoyo: true,
            repeat: 1,
          },
          0
        );
      }
    }, page);

    return () => ctx.revert();
  }, [effectiveFlipped, prefersReducedMotion]);

  const handleToggleOpen = () => {
    if (showBackCover) {
      setShowBackCover(false);
      return;
    }
    setIsOpen((prev) => {
      if (prev) setIsPageFlipped(false);
      return !prev;
    });
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Skills toolbox"
      className="w-full h-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8 lg:gap-12 overflow-hidden"
    >
      {/* Left text vertically centered with the book */}
      <div className="w-full lg:w-[40%] space-y-4 text-center lg:text-left">
        <p className="font-mono-label text-[11px] text-[#FFB45A]">01 · SKILLS / THE TOOLBOX</p>
        <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.02] text-white">
          Skills &amp;{' '}
          <span className="font-serif-accent font-normal text-[#FFB45A]">toolbox.</span>
        </h2>
        <p className="text-sm sm:text-base text-white/65 max-w-[36ch] mx-auto lg:mx-0 leading-relaxed">
          From Scikit-learn pipelines and FastAPI endpoints to Claude API, MCP, and React.js + TypeScript interfaces.
        </p>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
          <button
            type="button"
            onClick={handleToggleOpen}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#5A1426] hover:bg-[#731a31] border border-[#FFB45A]/35 text-xs font-mono-label text-[#F3E9DC] transition-colors"
          >
            {effectiveOpen ? 'Close book' : 'Open book'}
          </button>

          {effectiveOpen && (
            <button
              type="button"
              onClick={() => setIsPageFlipped((p) => !p)}
              className="hidden md:inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full bg-[#12141B] hover:bg-[#1B1E29] border border-white/15 text-xs font-mono-label text-white transition-colors"
            >
              {effectiveFlipped ? 'Prev page ↺' : 'Flip page ↻'}
            </button>
          )}

          {!effectiveOpen && (
            <button
              type="button"
              onClick={() => setShowBackCover((b) => !b)}
              className="min-h-[44px] px-3 py-2 text-[11px] font-mono-label text-white/55 hover:text-white transition-colors rounded-full"
            >
              {showBackCover ? 'Front cover' : 'Back cover'}
            </button>
          )}
        </div>
      </div>

      {/* Right: Real 3D Burgundy Hardcover */}
      <div className="w-full lg:w-[56%] flex flex-col items-center justify-center book-perspective relative">
        {/* Floor contact shadow (radial gradient, zero CSS blur filter) */}
        <div
          aria-hidden="true"
          className="absolute -bottom-6 w-[260px] sm:w-[330px] h-10 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, transparent 72%)',
          }}
        />

        <div
          className={`relative w-[248px] sm:w-[320px] h-[330px] sm:h-[420px] preserve-3d cursor-pointer select-none ${
            effectiveOpen ? 'sm:translate-x-[16%]' : ''
          }`}
          style={{
            transform: showBackCover
              ? 'rotateY(180deg) rotateX(6deg)'
              : effectiveOpen
              ? 'rotateX(5deg) rotateY(-6deg)'
              : 'rotateX(6deg) rotateY(-18deg)',
            transition: prefersReducedMotion
              ? 'none'
              : 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          onClick={handleToggleOpen}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 36) {
              if (dx < 0) {
                if (!effectiveOpen) {
                  setShowBackCover(false);
                  setIsOpen(true);
                } else if (!effectiveFlipped) {
                  setIsPageFlipped(true);
                }
              } else {
                if (effectiveOpen && effectiveFlipped) {
                  setIsPageFlipped(false);
                } else if (effectiveOpen) {
                  setIsOpen(false);
                }
              }
            }
            touchStartX.current = null;
          }}
          role="button"
          tabIndex={0}
          aria-label={effectiveOpen ? 'Close skills book' : 'Open skills book'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggleOpen();
            }
          }}
        >
          {/* Page-edge stack (right & bottom thickness) */}
          <div
            aria-hidden="true"
            className="absolute inset-y-2 right-0 w-6 bg-gradient-to-r from-[#E6DAC7] via-[#D8C8B0] to-[#C2B198] rounded-r-sm"
            style={{ transform: 'rotateY(90deg) translateZ(12px)' }}
          />
          <div
            aria-hidden="true"
            className="absolute left-2 right-2 bottom-0 h-5 bg-[#D7C9B3]"
            style={{ transform: 'rotateX(-90deg) translateZ(10px)' }}
          />

          {/* 24px Visible Spine */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-6 mat-cloth-burgundy border-r border-black/35 flex items-center justify-center"
            style={{ transform: 'rotateY(-90deg) translateZ(12px)' }}
          >
            <span className="font-mono-label text-[7px] text-[#FFB45A]/75 -rotate-90 whitespace-nowrap">
              SKILLS · VOL I
            </span>
          </div>

          {/* Cream Paper Base Page */}
          <div
            className="absolute inset-0 book-cover-radius mat-paper p-5 sm:p-6 border border-[#D4C4AE] flex flex-col justify-between overflow-hidden"
            style={{ transform: 'translateZ(2px)' }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-black/10 pb-2">
                <span className="font-mono-label text-[10px] text-[#5A1426]">
                  {effectiveFlipped ? 'INDEX · ENGINEERING' : 'INDEX · AI & ML'}
                </span>
                <span className="font-mono text-[10px] text-black/45 tabular-nums">
                  {effectiveFlipped ? 'p. 02' : 'p. 01'}
                </span>
              </div>

              {(effectiveFlipped ? SKILLS_BOOK_PAGES.right : SKILLS_BOOK_PAGES.left).map((group) => (
                <div key={group.category} className="space-y-1">
                  <h3 className="font-mono-label text-[9.5px] font-semibold text-[#5A1426]">
                    {group.category}
                  </h3>
                  <ul className="space-y-0.5 text-[11px] sm:text-xs text-[#1D1916]">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-[#F28C28]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-black/10 flex items-center justify-between font-mono text-[9px] text-black/50">
              <span>{OWNER.name}</span>
              <span className="md:hidden">Swipe to flip</span>
              <span className="hidden md:inline">Click Flip page</span>
            </div>
          </div>

          {/* Flipping Mid Page */}
          <div
            ref={pageFlipRef}
            aria-hidden="true"
            className="absolute inset-0 book-cover-radius preserve-3d origin-left pointer-events-none"
            style={{ transform: 'translateZ(6px)' }}
          >
            <div className="absolute inset-0 mat-paper book-cover-radius p-6 backface-hidden border border-[#D4C4AE] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-black/10 pb-2">
                  <span className="font-mono-label text-[10px] text-[#5A1426]">CERTIFICATIONS</span>
                  <span className="font-mono text-[10px] text-black/45">fold</span>
                </div>
                <ul className="space-y-2 text-xs text-[#1D1916]">
                  {OWNER.certifications.map((c) => (
                    <li key={c} className="leading-snug border-l-2 border-[#FFB45A] pl-2">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                ref={pageShadowRef}
                className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-transparent opacity-10 pointer-events-none"
              />
            </div>
            <div
              className="absolute inset-0 mat-paper book-cover-inner-radius backface-hidden border border-[#D4C4AE]"
              style={{ transform: 'rotateY(180deg)' }}
            />
          </div>

          {/* Front Burgundy Hardcover */}
          <div
            ref={coverRef}
            className="absolute inset-0 preserve-3d origin-left book-cover-radius"
            style={{ transform: 'translateZ(12px)' }}
          >
            <div className="absolute inset-0 backface-hidden book-cover-radius mat-cloth-burgundy p-[12px] flex flex-col justify-between">
              <div className="w-full h-full gold-foil-frame rounded-[4px_10px_10px_4px] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-mono-label text-[10px] text-[#FFB45A]">VOL. I</span>
                  <span className="font-mono-label text-[10px] text-[#F3E9DC]/60">TOOLBOX</span>
                </div>

                <div className="space-y-2 my-auto">
                  <h3
                    className="font-display font-bold text-3xl sm:text-4xl text-[#F3E9DC]"
                    style={{ textShadow: '0 1px 0 rgba(0,0,0,0.55)' }}
                  >
                    Skills
                  </h3>
                  <p className="font-serif-accent text-xl text-[#FFB45A]">The toolbox</p>
                </div>

                <p className="font-mono-label text-[9px] text-[#F3E9DC]/55">
                  (click or swipe to open)
                </p>
              </div>
            </div>

            {/* Inner Front Cover */}
            <div
              className="absolute inset-0 backface-hidden book-cover-inner-radius bg-[#420D1B] p-6 flex flex-col justify-between border-r border-black/30"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <span className="font-mono-label text-[10px] text-[#FFB45A]/75">EX LIBRIS</span>
              <div className="text-[#F3E9DC]/85 space-y-2">
                <SignatureLogo className="h-7 w-auto text-[#FFB45A]" />
                <p className="text-xs text-[#F3E9DC]/65">{OWNER.education.degree}</p>
                <p className="font-mono text-[10px] text-[#F3E9DC]/50">
                  CGPA {OWNER.education.cgpa}
                </p>
              </div>
            </div>
          </div>

          {/* Back Cover Face */}
          <div
            aria-hidden={!showBackCover}
            className="absolute inset-0 book-cover-inner-radius mat-cloth-burgundy p-[12px] flex flex-col justify-between backface-hidden"
            style={{
              transform: 'rotateY(180deg) translateZ(12px)',
            }}
          >
            <div className="w-full h-full gold-foil-frame rounded-[10px_4px_4px_10px] p-5 flex flex-col items-center justify-center gap-4 text-center">
              <SignatureLogo className="h-8 w-auto text-[#FFB45A]" />
              <p className="font-mono-label text-[10px] text-[#F3E9DC]/60">
                {OWNER.name} · {OWNER.city}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
