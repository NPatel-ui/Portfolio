import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { EASE } from '../lib/sceneRegistry';
import { CASE_STUDIES } from '../data/portfolio';

interface CaseStudiesSectionProps {
  prefersReducedMotion: boolean;
}

export function CaseStudiesSection({ prefersReducedMotion }: CaseStudiesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const statRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dashRefs = useRef<(SVGLineElement | null)[]>([]);
  const countedRef = useRef<Set<number>>(new Set());

  const current = CASE_STUDIES[activeIndex];

  // Stats count once per case study
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const alreadyCounted = countedRef.current.has(activeIndex);
    if (prefersReducedMotion || alreadyCounted) {
      current.stats.forEach((stat, idx) => {
        const el = statRefs.current[idx];
        if (el) el.textContent = `${stat.value.toFixed(stat.decimals)}${stat.suffix}`;
      });
      return;
    }

    countedRef.current.add(activeIndex);
    const ctx = gsap.context(() => {
      current.stats.forEach((stat, idx) => {
        const el = statRefs.current[idx];
        if (!el) return;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: stat.value,
          duration: 1.0,
          ease: EASE.enter,
          onUpdate: () => {
            el.textContent = `${obj.val.toFixed(stat.decimals)}${stat.suffix}`;
          },
        });
      });
    }, sec);

    return () => ctx.revert();
  }, [activeIndex, current.stats, prefersReducedMotion]);

  // Animate pipeline connectors via stroke-dashoffset ONLY while visible & tab active
  useEffect(() => {
    const sec = sectionRef.current;
    const lines = dashRefs.current.filter(Boolean) as SVGLineElement[];
    if (!sec || lines.length === 0 || prefersReducedMotion) return;

    const tween = gsap.to(lines, {
      strokeDashoffset: -24,
      duration: 1.2,
      repeat: -1,
      ease: 'none',
    });

    const updatePlayback = () => {
      if (document.hidden) tween.pause();
      else tween.play();
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !document.hidden) tween.play();
        else tween.pause();
      },
      { threshold: 0.1 }
    );

    io.observe(sec);
    document.addEventListener('visibilitychange', updatePlayback);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', updatePlayback);
      tween.kill();
    };
  }, [activeIndex, prefersReducedMotion]);

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-label="Case studies"
      className="w-full h-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10 flex flex-col justify-start md:justify-center overflow-y-auto no-scrollbar"
    >
      <div className="space-y-6 my-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono-label text-[11px] text-[#F28C28]">SELECTED WORK</p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.04] text-white">
              Three problems, from{' '}
              <span className="font-serif-accent font-normal text-[#F28C28]">raw data</span> to UI.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {CASE_STUDIES.map((cs, idx) => (
              <button
                key={cs.index}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setExpanded(false);
                }}
                className={`min-h-[44px] px-4 py-1.5 rounded-full font-mono-label text-[11px] border transition-colors tabular-nums ${
                  idx === activeIndex
                    ? 'bg-[#F28C28] text-[#07080D] border-[#F28C28] font-semibold'
                    : 'bg-[#12141B] text-white/60 border-white/10 hover:text-white'
                }`}
              >
                {cs.index}
              </button>
            ))}
          </div>
        </div>

        {/* Glass Screen Case Study Card */}
        <article className="mat-glass-screen rounded-[var(--r-xl)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3.5">
            <span className="font-mono-label text-[11px] text-[#F28C28]">
              {current.index} · {current.domain} · {current.topic}
            </span>
            <span className="font-mono-label text-[10px] text-white/45 tabular-nums">
              CASE {activeIndex + 1} / {CASE_STUDIES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3.5">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-[58ch]">
                {current.description}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {current.tech.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full bg-white/6 border border-white/10 font-mono text-[11px] text-[#F3E9DC]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Counting Stats */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {current.stats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="rounded-[var(--r-md)] bg-[#07080D]/65 border border-white/8 p-4 space-y-1"
                >
                  <span
                    ref={(el) => {
                      statRefs.current[idx] = el;
                    }}
                    className="block font-display font-extrabold text-2xl sm:text-4xl text-[#F28C28] tabular-nums"
                  >
                    {stat.value.toFixed(stat.decimals)}
                    {stat.suffix}
                  </span>
                  <span className="block font-mono-label text-[10px] text-white/55">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline diagram with rounded nodes and animated stroke-dashoffset */}
          <div className="pt-4 border-t border-white/10">
            <p className="font-mono-label text-[10px] text-white/45 mb-3">ARCHITECTURE PIPELINE</p>
            <div className="flex flex-wrap items-center gap-2">
              {current.pipeline.map((node, idx) => (
                <div key={node} className="flex items-center gap-2">
                  <div className="px-3.5 py-1.5 rounded-[var(--r-sm)] bg-[#07080D]/80 border border-white/10 font-mono text-[11px] text-[#F3E9DC]">
                    {node}
                  </div>
                  {idx < current.pipeline.length - 1 && (
                    <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
                      <line
                        ref={(el) => {
                          dashRefs.current[idx] = el;
                        }}
                        x1="0"
                        y1="5"
                        x2="20"
                        y2="5"
                        stroke="#F28C28"
                        strokeWidth="1.5"
                        strokeDasharray="6 6"
                      />
                      <polyline
                        points="16,2 21,5 16,8"
                        fill="none"
                        stroke="#F28C28"
                        strokeWidth="1.5"
                      />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              className="min-h-[44px] font-mono-label text-xs text-[#F28C28] hover:text-white transition-colors"
            >
              How I did it {expanded ? '▴' : '▾'}
            </button>

            {expanded && (
              <ul className="mt-3 space-y-1.5 text-sm text-white/75 list-disc pl-5 max-w-[60ch]">
                {current.howIDidIt.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            )}
          </div>
        </article>

        <div className="flex items-center justify-between gap-4">
          <span className="font-mono-label text-[10px] text-white/45">
            SYSTEM OWNERSHIP · {current.domain}
          </span>
          <div className="w-36 h-[3px] rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F28C28] transition-all duration-300"
              style={{ width: `${((activeIndex + 1) / CASE_STUDIES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
