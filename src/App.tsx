import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from './lib/gsap';
import { LenisProvider } from './lib/lenis';
import { createSceneTransition, EASE } from './lib/sceneRegistry';
import { Header } from './components/Header';
import { MenuOverlay, NavTarget } from './components/MenuOverlay';
import { HeroDeskScene } from './components/HeroDeskScene';
import { SceneId, useTour } from './hooks/useTour';

const SkillsBook3D = lazy(() =>
  import('./components/SkillsBook3D').then((m) => ({ default: m.SkillsBook3D }))
);
const DebugRunGame = lazy(() =>
  import('./components/DebugRunGame').then((m) => ({ default: m.DebugRunGame }))
);
const ResumePdfViewer = lazy(() =>
  import('./components/MonitorScreen').then((m) => ({ default: m.ResumePdfViewer }))
);
const ProjectsCarousel = lazy(() =>
  import('./components/ProjectsCarousel').then((m) => ({ default: m.ProjectsCarousel }))
);
const CaseStudiesSection = lazy(() =>
  import('./components/CaseStudiesSection').then((m) => ({ default: m.CaseStudiesSection }))
);
const JourneySection = lazy(() =>
  import('./components/JourneySection').then((m) => ({ default: m.JourneySection }))
);
const ContactSection = lazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const ResumeBook3D = lazy(() =>
  import('./components/ResumeBook3D').then((m) => ({ default: m.ResumeBook3D }))
);

const MAIN_SCENE_ORDER: SceneId[] = [
  'hero',
  'skills-book',
  'projects',
  'case-study',
  'journey',
  'contact',
  'resume-book',
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function SceneFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-6 h-6 rounded-full border-2 border-[#FFB45A]/30 border-t-[#FFB45A] animate-spin" />
    </div>
  );
}

function PortfolioStage() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeScene, setActiveScene] = useState<SceneId>('hero');
  const [mounted, setMounted] = useState<SceneId[]>(['hero']);
  const [menuOpen, setMenuOpen] = useState(false);

  const [skillsBookOpen, setSkillsBookOpen] = useState<boolean | undefined>(undefined);
  const [skillsPageFlipped, setSkillsPageFlipped] = useState<boolean | undefined>(undefined);
  const [resumeBookOpen, setResumeBookOpen] = useState<boolean | undefined>(undefined);

  const sceneEls = useRef<Partial<Record<SceneId, HTMLDivElement | null>>>({});
  const stageRef = useRef<HTMLElement>(null);
  const lastNavTimeRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const activeRef = useRef<SceneId>('hero');
  const prevRef = useRef<SceneId | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedRef = useRef(prefersReducedMotion);
  reducedRef.current = prefersReducedMotion;

  // Idle-preload lazy scene chunks after first paint
  useEffect(() => {
    const preload = () => {
      void import('./components/SkillsBook3D');
      void import('./components/ProjectsCarousel');
      void import('./components/CaseStudiesSection');
      void import('./components/JourneySection');
      void import('./components/ContactSection');
      void import('./components/ResumeBook3D');
      void import('./components/DebugRunGame');
      void import('./components/MonitorScreen');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(preload, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(preload, 1200);
    return () => window.clearTimeout(id);
  }, []);

  const goToScene = useCallback((next: SceneId) => {
    const current = activeRef.current;
    if (next === current) return;
    if (tlRef.current) {
      tlRef.current.progress(1);
      tlRef.current = null;
    }
    prevRef.current = current;
    activeRef.current = next;
    setActiveScene(next);
    setMounted([current, next]);
  }, []);

  useLayoutEffect(() => {
    const next = activeScene;
    const prev = prevRef.current;
    const inEl = sceneEls.current[next];
    const outEl = prev ? sceneEls.current[prev] : null;
    if (!inEl) return;

    const finish = () => {
      tlRef.current = null;
      gsap.set(inEl, { clearProps: 'opacity,transform' });
      setMounted((m) => (activeRef.current === next ? [next] : m));
    };

    const tl = createSceneTransition(inEl, outEl ?? null, reducedRef.current, finish);
    tlRef.current = tl;

    if (!tl) return;

    const safety = window.setTimeout(() => {
      if (tlRef.current === tl) {
        tl.progress(1);
      }
    }, 1000);

    return () => {
      window.clearTimeout(safety);
    };
  }, [activeScene]);

  // Dim stage when Menu is open
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (prefersReducedMotion) {
      gsap.set(stage, { opacity: menuOpen ? 0.2 : 1 });
      return;
    }
    gsap.to(stage, {
      opacity: menuOpen ? 0.2 : 1,
      duration: 0.38,
      ease: EASE.ui,
    });
  }, [menuOpen, prefersReducedMotion]);

  const stepScene = useCallback(
    (dir: 1 | -1) => {
      const now = Date.now();
      if (now - lastNavTimeRef.current < 620) return;
      const idx = MAIN_SCENE_ORDER.indexOf(activeScene);
      if (idx === -1) return;
      const nextIdx = Math.max(0, Math.min(MAIN_SCENE_ORDER.length - 1, idx + dir));
      if (nextIdx !== idx) {
        lastNavTimeRef.current = now;
        goToScene(MAIN_SCENE_ORDER[nextIdx]);
      }
    },
    [activeScene, goToScene]
  );

  // Single gesture controller for scene stepping + Esc closes takeovers
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (
        menuOpen ||
        activeScene === 'journey' ||
        activeScene === 'debug-game' ||
        activeScene === 'resume-monitor'
      ) {
        return;
      }
      if (Math.abs(e.deltaY) > 28) {
        stepScene(e.deltaY > 0 ? 1 : -1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) {
          setMenuOpen(false);
          return;
        }
        if (activeScene === 'debug-game' || activeScene === 'resume-monitor') {
          goToScene('hero');
          return;
        }
      }
      if (menuOpen || activeScene === 'debug-game' || activeScene === 'resume-monitor') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (activeScene !== 'journey') stepScene(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (activeScene !== 'journey') stepScene(-1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeScene, menuOpen, stepScene, goToScene]);

  const handleNavigate = useCallback(
    (target: NavTarget) => {
      const map: Record<NavTarget, SceneId> = {
        home: 'hero',
        work: 'case-study',
        projects: 'projects',
        journey: 'journey',
        contact: 'contact',
        resume: 'resume-monitor',
      };
      goToScene(map[target]);
    },
    [goToScene]
  );

  const { isTourActive, startTour, stopTour } = useTour({
    goToScene,
    setMenuOpen,
    setSkillsBookOpen,
    setSkillsPageFlipped,
    setResumeBookOpen,
  });

  const renderScene = (scene: SceneId) => {
    switch (scene) {
      case 'hero':
        return (
          <HeroDeskScene
            onSeeWork={() => {
              if (isTourActive) stopTour();
              goToScene('case-study');
            }}
            onOpenDebugGame={() => {
              if (isTourActive) stopTour();
              goToScene('debug-game');
            }}
            onOpenResumeMonitor={() => {
              if (isTourActive) stopTour();
              goToScene('resume-monitor');
            }}
            prefersReducedMotion={prefersReducedMotion}
            isDimmed={menuOpen}
          />
        );
      case 'skills-book':
        return (
          <SkillsBook3D
            prefersReducedMotion={prefersReducedMotion}
            forcedOpen={skillsBookOpen}
            forcedPageFlipped={skillsPageFlipped}
          />
        );
      case 'debug-game':
        return <DebugRunGame onExit={() => goToScene('hero')} />;
      case 'resume-monitor':
        return <ResumePdfViewer onClose={() => goToScene('hero')} />;
      case 'projects':
        return <ProjectsCarousel prefersReducedMotion={prefersReducedMotion} />;
      case 'case-study':
        return <CaseStudiesSection prefersReducedMotion={prefersReducedMotion} />;
      case 'journey':
        return (
          <JourneySection
            prefersReducedMotion={prefersReducedMotion}
            onReachBoundary={(dir) => goToScene(dir === 'prev' ? 'case-study' : 'contact')}
          />
        );
      case 'contact':
        return (
          <ContactSection
            prefersReducedMotion={prefersReducedMotion}
            onOpenResume={() => goToScene('resume-monitor')}
          />
        );
      case 'resume-book':
        return (
          <ResumeBook3D
            prefersReducedMotion={prefersReducedMotion}
            forcedOpen={resumeBookOpen}
            onOpenPdfViewer={() => goToScene('resume-monitor')}
          />
        );
    }
  };

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden bg-[#07080D] text-white"
      onTouchStart={(e) => {
        touchStartYRef.current = e.touches[0].clientY;
      }}
      onTouchEnd={(e) => {
        if (
          touchStartYRef.current === null ||
          menuOpen ||
          activeScene === 'journey' ||
          activeScene === 'debug-game' ||
          activeScene === 'resume-monitor'
        ) {
          touchStartYRef.current = null;
          return;
        }
        const dy = touchStartYRef.current - e.changedTouches[0].clientY;
        if (Math.abs(dy) > 56) {
          stepScene(dy > 0 ? 1 : -1);
        }
        touchStartYRef.current = null;
      }}
    >
      <Header
        onOpenMenu={() => {
          if (isTourActive) stopTour();
          setMenuOpen(true);
        }}
        onStartTour={startTour}
        onStopTour={stopTour}
        isTourActive={isTourActive}
        onGoHome={() => {
          if (isTourActive) stopTour();
          goToScene('hero');
        }}
      />

      <main ref={stageRef} className="relative w-full h-full">
        {mounted.map((id) => (
          <div
            key={id}
            ref={(el) => {
              sceneEls.current[id] = el;
            }}
            className={`absolute inset-0 w-full h-full ${
              id === activeScene ? 'z-10' : 'z-0 pointer-events-none'
            }`}
            aria-hidden={id !== activeScene}
          >
            <Suspense fallback={<SceneFallback />}>{renderScene(id)}</Suspense>
          </div>
        ))}
      </main>

      <MenuOverlay
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
        prefersReducedMotion={prefersReducedMotion}
      />
    </div>
  );
}

export function App() {
  return (
    <LenisProvider>
      <PortfolioStage />
    </LenisProvider>
  );
}

export default App;
