import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { useLenis } from '../lib/lenis';
import { EASE } from '../lib/sceneRegistry';
import { JOURNEY_MILESTONES } from '../data/portfolio';

interface JourneySectionProps {
  prefersReducedMotion: boolean;
  onReachBoundary?: (dir: 'prev' | 'next') => void;
}

const NODE_COORDS = [
  { x: 40, y: 185 },
  { x: 145, y: 85 },
  { x: 255, y: 175 },
  { x: 365, y: 75 },
  { x: 475, y: 35 },
];

const WAVE_D =
  'M 40 185 C 88 185, 100 85, 145 85 C 195 85, 205 175, 255 175 C 310 175, 315 75, 365 75 C 415 75, 435 35, 475 35';

export function JourneySection({ prefersReducedMotion, onReachBoundary }: JourneySectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef(0);

  const [activeIdx, setActiveIdx] = useState(0);
  const { attachScroller, detachScroller } = useLenis();

  // Root Lenis + ScrollTrigger scrub (no nested Lenis, no setState per frame)
  useEffect(() => {
    const scroller = scrollerRef.current;
    const pinStage = pinStageRef.current;
    const path = pathRef.current;
    const glowPath = glowPathRef.current;
    const bar = progressBarRef.current;
    if (!scroller || !pinStage || !path || !bar) return;

    const totalLength = path.getTotalLength();
    const setDash = (offset: number) => {
      path.style.strokeDashoffset = String(offset);
      if (glowPath) glowPath.style.strokeDashoffset = String(offset);
    };

    path.style.strokeDasharray = String(totalLength);
    if (glowPath) glowPath.style.strokeDasharray = String(totalLength);

    if (prefersReducedMotion) {
      setDash(0);
      gsap.set(bar, { scaleX: 1, transformOrigin: 'left center' });
      return;
    }

    setDash(totalLength);
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });

    attachScroller(scroller, pinStage);

    const proxy = { progress: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: pinStage,
          scroller,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          onUpdate: (self) => {
            const p = self.progress;
            setDash(totalLength * (1 - p));
            bar.style.transform = `scaleX(${p})`;
            const idx = Math.min(
              JOURNEY_MILESTONES.length - 1,
              Math.floor(p * JOURNEY_MILESTONES.length)
            );
            if (idx !== activeIdxRef.current) {
              activeIdxRef.current = idx;
              setActiveIdx(idx);
            }
          },
        },
      });
    }, scroller);

    return () => {
      ctx.revert();
      detachScroller();
    };
  }, [prefersReducedMotion, attachScroller, detachScroller]);

  // Smooth digit roll between years (transform + opacity only, zero filter blur)
  useEffect(() => {
    const el = yearRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.45, ease: EASE.enter }
      );
    }, el);

    return () => ctx.revert();
  }, [activeIdx, prefersReducedMotion]);

  const milestone = JOURNEY_MILESTONES[activeIdx];
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <section
      id="journey"
      ref={scrollerRef}
      aria-label="Roadmap and journey"
      className="w-full h-full overflow-y-auto no-scrollbar relative"
    >
      <div
        ref={pinStageRef}
        className="relative w-full"
        style={{ height: prefersReducedMotion ? '100%' : isMobile ? '210dvh' : '260dvh' }}
      >
        <div className="sticky top-0 h-[100dvh] w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10 flex flex-col justify-between">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono-label text-[11px] text-[#FFB45A]">THE ROADMAP</p>
              <h2 className="font-display font-bold text-3xl sm:text-5xl text-white">
                From C++ basics to{' '}
                <span className="font-serif-accent font-normal text-[#FFB45A]">shipping</span>{' '}
                models.
              </h2>
            </div>

            {onReachBoundary && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onReachBoundary('prev')}
                  className="min-h-[44px] px-3.5 py-1 rounded-full bg-[#12141B] border border-white/10 font-mono-label text-[10px] text-white/70 hover:text-white"
                >
                  ↑ Case Study
                </button>
                <button
                  type="button"
                  onClick={() => onReachBoundary('next')}
                  className="min-h-[44px] px-3.5 py-1 rounded-full bg-[#12141B] border border-white/10 font-mono-label text-[10px] text-white/70 hover:text-white"
                >
                  Contact ↓
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center my-auto">
            {/* Left: Huge cream numeral */}
            <div className="lg:col-span-6 space-y-4">
              <div
                ref={yearRef}
                className="font-display font-extrabold text-[clamp(4.25rem,13vw,9.5rem)] leading-none tracking-[-0.04em] year-numeral tabular-nums select-none"
              >
                {milestone.displayYear}
              </div>

              <div className="space-y-2 max-w-[50ch]">
                <p className="font-mono-label text-[11px] text-[#FFB45A]">{milestone.category}</p>
                <h3 className="font-display font-bold text-xl sm:text-3xl text-white">
                  {milestone.title}
                </h3>
                <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                  {milestone.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {JOURNEY_MILESTONES.map((m, i) => (
                  <button
                    key={m.year}
                    type="button"
                    onClick={() => {
                      activeIdxRef.current = i;
                      setActiveIdx(i);
                    }}
                    className={`min-h-[44px] px-3.5 py-1 rounded-full font-mono text-[11px] border transition-colors tabular-nums ${
                      i === activeIdx
                        ? 'bg-[#FFB45A] text-[#07080D] border-[#FFB45A] font-semibold'
                        : 'border-white/10 text-white/55 hover:text-white'
                    }`}
                  >
                    {m.displayYear}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Thicker glowing amber wave (glow via static wide translucent duplicate path, zero SVG filter) */}
            <div className="lg:col-span-6">
              <svg
                viewBox="0 0 510 230"
                className="w-full h-auto overflow-visible"
                aria-label="Roadmap timeline curve"
              >
                <defs>
                  <linearGradient id="journey-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F28C28" />
                    <stop offset="100%" stopColor="#FFB45A" />
                  </linearGradient>
                </defs>

                {/* Base track */}
                <path
                  d={WAVE_D}
                  fill="none"
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Static glow duplicate path (no animated SVG filter) */}
                <path
                  ref={glowPathRef}
                  d={WAVE_D}
                  fill="none"
                  stroke="#FFB45A"
                  strokeOpacity="0.22"
                  strokeWidth="12"
                  strokeLinecap="round"
                />

                {/* Crisp foreground wave */}
                <path
                  ref={pathRef}
                  d={WAVE_D}
                  fill="none"
                  stroke="url(#journey-wave-grad)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />

                {JOURNEY_MILESTONES.map((m, i) => {
                  const pt = NODE_COORDS[i];
                  const isPassed = i <= activeIdx;
                  const isCurrent = i === activeIdx;
                  return (
                    <g
                      key={m.year}
                      className="transition-opacity duration-300"
                      style={{ opacity: isPassed ? 1 : 0.3 }}
                    >
                      {isCurrent && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={13}
                          fill="none"
                          stroke="#FFB45A"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCurrent ? 6.5 : 5}
                        fill={isPassed ? '#FFB45A' : '#12141B'}
                        stroke="#F28C28"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 16}
                        textAnchor="middle"
                        className="fill-white/80 font-mono text-[10px] tabular-nums"
                      >
                        {m.displayYear}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono-label text-[10px] text-white/45 text-center sm:text-left">
              KEEP SCROLLING TO TRAVEL THE ROAD
            </p>
            <div className="w-full h-[3px] rounded-full bg-white/10 overflow-hidden">
              <div ref={progressBarRef} className="w-full h-full rounded-full bg-[#FFB45A]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
