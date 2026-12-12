import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { EASE } from '../lib/sceneRegistry';
import { PROJECTS, ProjectItem } from '../data/portfolio';

function ProjectPreview({ type }: { type: ProjectItem['previewType'] }) {
  if (type === 'churn') {
    return (
      <div className="w-full h-36 sm:h-44 rounded-[var(--r-sm)] bg-[#07080D]/90 border border-white/10 p-4 flex flex-col justify-between font-mono text-[11px]">
        <div className="flex items-center justify-between text-white/50 border-b border-white/8 pb-2">
          <span>model_eval.py</span>
          <span className="text-[#FFB45A]">MLPClassifier</span>
        </div>
        <div className="space-y-1.5 text-xs tabular-nums">
          <div className="flex justify-between">
            <span className="text-white/55">dataset</span>
            <span className="text-[#F3E9DC]">IBM Telco Churn</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/55">test_accuracy</span>
            <span className="text-white">79.38%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/55">roc_auc</span>
            <span className="text-[#FFB45A]">0.8530</span>
          </div>
        </div>
        <div className="text-[10px] text-white/45 border-t border-white/8 pt-2 truncate">
          Preprocessing · Feature Eng · Hyperparameter Tuning
        </div>
      </div>
    );
  }

  if (type === 'aqi') {
    return (
      <div className="w-full h-36 sm:h-44 rounded-[var(--r-sm)] bg-[#07080D]/90 border border-white/10 p-4 flex flex-col justify-between font-mono text-[11px]">
        <div className="flex items-center justify-between text-white/50 border-b border-white/8 pb-2">
          <span>GET /api/v1/forecast</span>
          <span className="text-emerald-400">200 OK</span>
        </div>
        <pre className="text-[10px] sm:text-[10.5px] leading-relaxed text-[#F3E9DC]/90 overflow-hidden tabular-nums">
{`{
  "pipeline": "RandomForestRegressor",
  "features": 17,
  "mae_test_a": 22.34,
  "mae_test_b": 17.08
}`}
        </pre>
        <div className="text-[10px] text-white/45 border-t border-white/8 pt-2 truncate">
          2015–2020 Historical Indian Air-Quality Data
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-36 sm:h-44 rounded-[var(--r-sm)] bg-[#07080D]/90 border border-white/10 p-4 flex flex-col justify-between font-mono text-[11px]">
      <div className="flex items-center justify-between text-white/50 border-b border-white/8 pb-2">
        <span>Nextreact System INC</span>
        <span className="text-sky-400">Frontend Intern</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-white/55">stack</span>
          <span className="text-[#F3E9DC]">React.js · TypeScript</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/55">markup</span>
          <span className="text-white">Semantic HTML5 / CSS3</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/55">tenure</span>
          <span className="text-[#FFB45A]">Aug 2026 – Present</span>
        </div>
      </div>
      <div className="text-[10px] text-white/45 border-t border-white/8 pt-2 truncate">
        Production Web Interfaces · Component Architecture
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  prefersReducedMotion,
}: {
  project: ProjectItem;
  prefersReducedMotion: boolean;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card || prefersReducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const qRotX = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: EASE.ui });
    const qRotY = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: EASE.ui });
    gsap.set(card, { transformPerspective: 1100 });
    const qGlareX = glare ? gsap.quickTo(glare, 'x', { duration: 0.4, ease: EASE.ui }) : null;
    const qGlareY = glare ? gsap.quickTo(glare, 'y', { duration: 0.4, ease: EASE.ui }) : null;

    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      qRotY(nx * 7);
      qRotX(ny * -6);
      qGlareX?.(nx * 90);
      qGlareY?.(ny * 70);
    };

    const onEnter = () => {
      if (glare) gsap.to(glare, { opacity: 0.16, duration: 0.25, ease: EASE.ui });
    };

    const onLeave = () => {
      qRotX(0);
      qRotY(0);
      if (glare) gsap.to(glare, { opacity: 0, duration: 0.3, ease: EASE.ui });
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointerleave', onLeave);
    return () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <article
      ref={cardRef}
      className="relative snap-start shrink-0 w-[85vw] sm:w-[460px] lg:w-[510px] mat-glass-screen rounded-[var(--r-lg)] p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden"
    >
      {/* Subtle glare layer (transform + opacity only) */}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-0"
        style={{
          background:
            'radial-gradient(circle, rgba(255,180,90,0.45) 0%, rgba(255,255,255,0.12) 40%, transparent 72%)',
        }}
      />

      <ProjectPreview type={project.previewType} />

      <div className="space-y-2 relative z-10">
        <div className="flex items-center justify-between gap-3 font-mono-label text-[10px]">
          <span className="text-[#FFB45A]">{project.date}</span>
          <span className="text-white/55 tabular-nums">{project.metrics.join(' · ')}</span>
        </div>

        <h3 className="font-display font-bold text-xl text-white">{project.title}</h3>

        <p className="text-sm text-white/70 leading-relaxed max-w-[52ch]">{project.description}</p>
      </div>

      <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-full bg-white/6 border border-white/10 font-mono text-[10px] text-[#F3E9DC]"
            >
              {tech}
            </span>
          ))}
        </div>

        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 min-h-[44px] inline-flex items-center font-mono-label text-[10px] text-[#FFB45A] hover:underline"
        >
          GitHub ↗
        </a>
      </div>
    </article>
  );
}

export function ProjectsCarousel({
  prefersReducedMotion = false,
}: {
  prefersReducedMotion?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 420, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="projects"
      aria-label="Side projects"
      className="w-full h-full flex flex-col justify-center pl-5 sm:pl-8 lg:pl-12 pt-20 pb-10 overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto pr-5 sm:pr-8 lg:pr-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div className="space-y-2">
          <p className="font-mono-label text-[11px] text-[#FFB45A]">SIDE PROJECTS</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.04] text-white">
            Things I build{' '}
            <span className="font-serif-accent font-normal text-[#FFB45A]">after hours.</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous project"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#12141B] border border-white/15 hover:border-[#FFB45A] flex items-center justify-center text-white transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next project"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#12141B] border border-white/15 hover:border-[#FFB45A] flex items-center justify-center text-white transition-colors"
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-6 sm:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pr-12 pb-4"
      >
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
