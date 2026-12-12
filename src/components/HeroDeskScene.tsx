import { useEffect, useMemo, useRef, useState } from 'react';
import { Draggable, gsap } from '../lib/gsap';
import { computeMatrix3d, Point2D } from '../lib/matrix3d';
import { EASE } from '../lib/sceneRegistry';
import { OWNER, STICKY_NOTES } from '../data/portfolio';
import { MonitorScreen } from './MonitorScreen';

const ENABLE_POINTER_LIGHT = true;
const DESIGN_W = 2560;
const DESIGN_H = 1440;
const MONITOR_W = 868;
const MONITOR_H = 540;

// Measured inner screen corners of the monitor in 2560x1440 desk asset
const MONITOR_CORNERS: [Point2D, Point2D, Point2D, Point2D] = [
  { x: 1204, y: 350 },
  { x: 2072, y: 341 },
  { x: 2059, y: 912 },
  { x: 1204, y: 853 },
];

interface HeroDeskSceneProps {
  onSeeWork: () => void;
  onOpenDebugGame: () => void;
  onOpenResumeMonitor: () => void;
  prefersReducedMotion: boolean;
  isDimmed: boolean;
}

export function HeroDeskScene({
  onSeeWork,
  onOpenDebugGame,
  onOpenResumeMonitor,
  prefersReducedMotion,
  isDimmed,
}: HeroDeskSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const viewportBoxRef = useRef<HTMLDivElement>(null);
  const deskStageRef = useRef<HTMLDivElement>(null);
  const parallaxImgRef = useRef<HTMLDivElement>(null);
  const lampGlowRef = useRef<HTMLImageElement>(null);
  const defocusRef = useRef<HTMLImageElement>(null);
  const pointerLightRef = useRef<HTMLDivElement>(null);
  const stickyRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isDollied, setIsDollied] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [lampOn, setLampOn] = useState<boolean>(() => {
    try {
      const saved = sessionStorage.getItem('desk-lamp-on');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [stageLayout, setStageLayout] = useState<{
    scale: number;
    offsetX: number;
    offsetY: number;
    isMobile: boolean;
  }>({ scale: 0.5625, offsetX: 0, offsetY: 0, isMobile: false });

  const monitorMatrix = useMemo(
    () => computeMatrix3d(MONITOR_W, MONITOR_H, MONITOR_CORNERS),
    []
  );

  // Persist lamp state for session
  const toggleLamp = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLampOn((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem('desk-lamp-on', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  // Pause infinite lamp breath when tab is hidden
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Compute exact 16:9 cover scale so overlays stay pixel-locked at every viewport size
  useEffect(() => {
    const box = viewportBoxRef.current;
    if (!box) return;

    const update = () => {
      const w = box.clientWidth || window.innerWidth;
      const h = box.clientHeight || window.innerHeight;
      const isMobile = window.innerWidth < 768;
      const scale = Math.max(w / DESIGN_W, h / DESIGN_H);
      const scaledW = DESIGN_W * scale;
      const scaledH = DESIGN_H * scale;
      // On desktop shift slightly right so monitor sits in right 62%; on mobile center on monitor
      const focusX = isMobile ? 0.64 : 0.56;
      const focusY = isMobile ? 0.44 : 0.5;
      const offsetX = Math.min(0, Math.max(w - scaledW, w * 0.5 - scaledW * focusX));
      const offsetY = Math.min(0, Math.max(h - scaledH, h * 0.5 - scaledH * focusY));
      setStageLayout({ scale, offsetX, offsetY, isMobile });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Initial load entrance
  useEffect(() => {
    const scope = sectionRef.current;
    const textEls = heroTextRef.current?.querySelectorAll('[data-hero-line]');
    const stageEl = deskStageRef.current;
    if (!scope || !textEls || textEls.length === 0 || !stageEl) return;

    const forceVisible = () => {
      gsap.set(textEls, { y: 0, opacity: 1, visibility: 'visible', clearProps: 'transform' });
      gsap.set(stageEl, { opacity: 1, visibility: 'visible' });
    };

    if (prefersReducedMotion) {
      forceVisible();
      return;
    }

    let completed = false;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          completed = true;
          forceVisible();
        },
      });
      tl.from(textEls, {
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.045,
        ease: EASE.enter,
      });
    }, scope);

    const fallback = window.setTimeout(() => {
      if (!completed) forceVisible();
    }, 1500);

    return () => {
      window.clearTimeout(fallback);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // Pointer parallax + subtle warm pointer light (desktop pointer:fine only, quickTo, rAF throttled)
  useEffect(() => {
    if (prefersReducedMotion || isDollied) return;
    const isFineDesktop =
      window.matchMedia('(min-width: 900px) and (pointer: fine)').matches;
    if (!isFineDesktop) return;

    const imgLayer = parallaxImgRef.current;
    const glowLayer = lampGlowRef.current;
    const lightEl = pointerLightRef.current;
    if (!imgLayer) return;

    const qImgX = gsap.quickTo(imgLayer, 'x', { duration: 0.65, ease: EASE.ui });
    const qImgY = gsap.quickTo(imgLayer, 'y', { duration: 0.65, ease: EASE.ui });
    const qGlowX = glowLayer ? gsap.quickTo(glowLayer, 'x', { duration: 0.75, ease: EASE.ui }) : null;
    const qGlowY = glowLayer ? gsap.quickTo(glowLayer, 'y', { duration: 0.75, ease: EASE.ui }) : null;
    const qLightX =
      ENABLE_POINTER_LIGHT && lightEl
        ? gsap.quickTo(lightEl, 'x', { duration: 0.45, ease: EASE.ui })
        : null;
    const qLightY =
      ENABLE_POINTER_LIGHT && lightEl
        ? gsap.quickTo(lightEl, 'y', { duration: 0.45, ease: EASE.ui })
        : null;

    let rafPending = false;
    let lastX = 0;
    let lastY = 0;

    const onMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        const nx = (lastX / window.innerWidth - 0.5) * 2;
        const ny = (lastY / window.innerHeight - 0.5) * 2;
        qImgX(nx * -8);
        qImgY(ny * -6);
        qGlowX?.(nx * -14);
        qGlowY?.(ny * -10);
        if (qLightX && qLightY) {
          qLightX(lastX - 180);
          qLightY(lastY - 180);
        }
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.set(imgLayer, { x: 0, y: 0 });
      if (glowLayer) gsap.set(glowLayer, { x: 0, y: 0 });
    };
  }, [prefersReducedMotion, isDollied]);

  // Monitor dolly camera move (transform + opacity only, no runtime filter: blur)
  useEffect(() => {
    const scope = sectionRef.current;
    const stage = deskStageRef.current;
    const textBox = heroTextRef.current;
    const defocus = defocusRef.current;
    if (!scope || !stage || !textBox) return;

    const dollyScale = stageLayout.isMobile ? 1.6 : 2.15;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(stage, { scale: isDollied ? dollyScale : 1 });
        gsap.set(textBox, { opacity: isDollied || isDimmed ? 0.14 : 1 });
        if (defocus) gsap.set(defocus, { opacity: isDimmed ? 0.85 : 0 });
        return;
      }

      if (isDollied) {
        gsap.set(stage, { willChange: 'transform' });
        gsap.to(stage, {
          scale: dollyScale,
          transformOrigin: '64% 43.5%',
          force3D: true,
          duration: 0.95,
          ease: EASE.camera,
          onComplete: () => {
            gsap.set(stage, { willChange: 'auto' });
          },
        });
        gsap.to(textBox, {
          opacity: 0.12,
          x: -16,
          duration: 0.45,
          ease: EASE.ui,
        });
      } else {
        gsap.set(stage, { willChange: 'transform' });
        gsap.to(stage, {
          scale: 1,
          transformOrigin: '64% 43.5%',
          force3D: true,
          duration: 0.8,
          ease: EASE.return,
          onComplete: () => {
            gsap.set(stage, { willChange: 'auto' });
          },
        });
        gsap.to(textBox, {
          opacity: isDimmed ? 0.18 : 1,
          x: 0,
          duration: 0.5,
          ease: EASE.return,
        });
      }

      if (defocus) {
        gsap.to(defocus, {
          opacity: isDimmed ? 0.85 : 0,
          duration: 0.4,
          ease: EASE.ui,
        });
      }
    }, scope);

    return () => ctx.revert();
  }, [isDollied, isDimmed, prefersReducedMotion, stageLayout.isMobile]);

  // Draggable sticky notes on the monitor bezel
  useEffect(() => {
    const stage = deskStageRef.current;
    if (!stage) return;
    const ctx = gsap.context(() => {
      stickyRefs.current.forEach((el) => {
        if (!el) return;
        Draggable.create(el, {
          type: 'x,y',
          bounds: stage,
          onPress(e) {
            e.stopPropagation();
            gsap.to(el, { scale: 1.06, duration: 0.15, ease: EASE.ui });
          },
          onRelease() {
            gsap.to(el, { scale: 1, duration: 0.2, ease: EASE.ui });
          },
        });
      });
    }, stage);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isDollied) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDollied(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDollied]);

  const pauseGlowAnim = prefersReducedMotion || tabHidden || isDollied || !lampOn;

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Hero"
      style={{ isolation: 'isolate', contain: 'paint' }}
      className="relative w-full h-full flex flex-col md:flex-row items-center justify-end md:justify-start overflow-hidden bg-[#07080D]"
    >
      {/* Subtle warm pointer light (desktop fine pointer only, transform only) */}
      {ENABLE_POINTER_LIGHT && !prefersReducedMotion && !isDollied && (
        <div
          ref={pointerLightRef}
          aria-hidden="true"
          className="hidden md:block pointer-events-none fixed top-0 left-0 z-10 w-[360px] h-[360px] rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(255,180,90,0.16) 0%, rgba(242,140,40,0.05) 45%, transparent 72%)',
            transform: 'translate3d(-400px, -400px, 0)',
          }}
        />
      )}

      {/* Pixel-locked 16:9 Desk Viewport */}
      <div
        ref={viewportBoxRef}
        onClick={() => setIsDollied((d) => !d)}
        role="button"
        tabIndex={0}
        aria-label="Interactive desk monitor — click to zoom into code"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsDollied((d) => !d);
          }
        }}
        className="relative md:absolute inset-0 w-full h-[46dvh] md:h-full cursor-pointer group overflow-hidden shrink-0"
      >
        <div
          ref={deskStageRef}
          style={{
            width: `${DESIGN_W}px`,
            height: `${DESIGN_H}px`,
            transformOrigin: '0 0',
            transform: `translate3d(${stageLayout.offsetX}px, ${stageLayout.offsetY}px, 0) scale(${stageLayout.scale})`,
          }}
          className="relative"
        >
          {/* Base desk image with baked vignette & edge falloff */}
          <div ref={parallaxImgRef} className="absolute inset-0 scale-[1.015]">
            <picture>
              <source
                type="image/avif"
                srcSet="/assets/desk-1280.avif 1280w, /assets/desk-1920.avif 1920w, /assets/desk-2560.avif 2560w"
                sizes="100vw"
              />
              <source
                type="image/webp"
                srcSet="/assets/desk-1280.webp 1280w, /assets/desk-1920.webp 1920w, /assets/desk-2560.webp 2560w"
                sizes="100vw"
              />
              <img
                src="/assets/desk-1920.webp"
                alt="Dark home-office desk illuminated by a warm amber brass lamp"
                width={DESIGN_W}
                height={DESIGN_H}
                decoding="async"
                fetchPriority="high"
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            </picture>
          </div>

          {/* Pre-blurred defocus copy (crossfaded on menu open, zero runtime blur) */}
          <img
            ref={defocusRef}
            src="/assets/desk-defocus-1280.webp"
            alt=""
            aria-hidden="true"
            width={1280}
            height={720}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-0"
          />

          {/* Lamp off ambient dim overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#04060D] pointer-events-none transition-opacity duration-500"
            style={{ opacity: lampOn ? 0 : 0.48 }}
          />

          {/* Baked additive warm lamp glow layer */}
          <img
            ref={lampGlowRef}
            src="/assets/lamp-glow.webp"
            alt=""
            aria-hidden="true"
            width={1280}
            height={720}
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
              pauseGlowAnim ? 'anim-paused' : 'animate-lamp-breath'
            }`}
            style={{ opacity: lampOn ? 0.85 : 0 }}
          />

          {/* Signature moment (b): Clickable brass lamp switch */}
          <button
            type="button"
            onClick={toggleLamp}
            aria-label={lampOn ? 'Switch desk lamp off' : 'Switch desk lamp on'}
            aria-pressed={lampOn}
            title={lampOn ? 'Turn lamp off' : 'Turn lamp on'}
            style={{ left: '660px', top: '130px', width: '360px', height: '340px' }}
            className="absolute z-20 rounded-full bg-transparent hover:ring-2 hover:ring-[#FFB45A]/35 focus-visible:ring-2 focus-visible:ring-[#FFB45A] transition-shadow"
          />

          {/* Monitor Screen Quad mapped via exact CSS matrix3d */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: `${MONITOR_W}px`,
              height: `${MONITOR_H}px`,
              transformOrigin: '0 0',
              transform: monitorMatrix,
            }}
            className={`overflow-hidden rounded-[8px] border transition-colors ${
              isDollied ? 'border-[#FFB45A]/60' : 'border-white/10 group-hover:border-[#FFB45A]/40'
            }`}
          >
            <MonitorScreen
              isDollied={isDollied}
              prefersReducedMotion={prefersReducedMotion}
              onStartDebugRun={onOpenDebugGame}
              onOpenPdf={onOpenResumeMonitor}
            />
          </div>

          {/* Signature moment (d): Draggable sticky notes on the monitor bezel */}
          {STICKY_NOTES.map((note, idx) => (
            <div
              key={note.id}
              ref={(el) => {
                stickyRefs.current[idx] = el;
              }}
              onClick={(e) => e.stopPropagation()}
              role="note"
              aria-label={`Sticky note: ${note.text}`}
              style={{
                left: `${note.x}px`,
                top: `${note.y}px`,
                width: '92px',
                minHeight: '82px',
                backgroundColor: note.color,
                transform: `rotate(${note.rotate}deg)`,
                touchAction: 'none',
              }}
              className="absolute z-20 rounded-[8px] p-2.5 text-[#1A150E] font-mono text-[11px] leading-snug font-medium shadow-[8px_12px_20px_rgba(0,0,0,0.5)] cursor-grab active:cursor-grabbing select-none"
            >
              {note.text}
            </div>
          ))}
        </div>

        {isDollied && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsDollied(false);
            }}
            className="absolute bottom-6 right-6 z-30 min-h-[44px] px-4 py-2 rounded-full bg-[#07080D]/90 border border-white/20 font-mono-label text-[10px] text-white hover:border-[#FFB45A]"
          >
            ← Back to Desk [Esc]
          </button>
        )}
      </div>

      {/* Left-side soft readability scrim on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080D] via-[#07080D]/70 to-transparent md:bg-gradient-to-r md:from-[#07080D] md:via-[#07080D]/55 md:to-transparent"
      />

      {/* Pre-rendered 256x256 noise PNG tile */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 film-grain-tile" />

      {/* Left: Hero Typography */}
      <div
        ref={heroTextRef}
        className="relative z-20 w-full md:w-[46%] lg:w-[42%] px-5 sm:px-8 lg:px-12 pb-8 md:pb-0 space-y-4 sm:space-y-5 text-left"
      >
        <h1 className="font-display font-extrabold text-[clamp(2.6rem,11vw,3.6rem)] md:text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.94] tracking-[-0.03em] text-white">
          <span data-hero-line className="block">
            {OWNER.headlineLine1}
          </span>
          <span data-hero-line className="block">
            {OWNER.headlineLine2}
          </span>
          <span data-hero-line className="block text-[#FFB45A] font-serif-accent font-normal italic">
            {OWNER.headlineLine3}
          </span>
        </h1>

        <p data-hero-line className="text-base sm:text-lg text-[#F3E9DC] font-medium max-w-[36ch] leading-snug">
          {OWNER.valueProp}
        </p>

        <p data-hero-line className="text-xs sm:text-sm text-white/65 leading-relaxed max-w-[44ch]">
          {OWNER.bio}
        </p>

        <div data-hero-line className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onSeeWork}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F28C28] hover:bg-[#FFB45A] text-[#07080D] font-semibold text-sm transition-colors"
          >
            See my work
          </button>
          <button
            type="button"
            onClick={onOpenResumeMonitor}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#12141B] hover:bg-[#1B1E29] text-white border border-white/15 font-medium text-sm transition-colors"
          >
            Open my résumé
          </button>
        </div>

        <div
          data-hero-line
          className="pt-1 font-mono-label text-[10px] text-white/45 flex flex-wrap gap-x-2 gap-y-1"
        >
          {OWNER.heroTech.map((tech, idx) => (
            <span key={tech}>
              {tech}
              {idx < OWNER.heroTech.length - 1 ? ' ·' : ''}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
