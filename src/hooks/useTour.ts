import { useCallback, useEffect, useRef, useState } from 'react';

export type SceneId =
  | 'hero'
  | 'skills-book'
  | 'debug-game'
  | 'resume-monitor'
  | 'projects'
  | 'case-study'
  | 'journey'
  | 'contact'
  | 'resume-book';

interface TourActions {
  goToScene: (scene: SceneId) => void;
  setMenuOpen: (open: boolean) => void;
  setSkillsBookOpen: (open: boolean | undefined) => void;
  setSkillsPageFlipped: (flipped: boolean | undefined) => void;
  setResumeBookOpen: (open: boolean | undefined) => void;
}

/**
 * Guided Tour (INFERRED optional feature):
 * Auto-plays hero -> skills-book -> debug-game -> resume-monitor ->
 * projects -> case-study -> journey -> contact -> resume-book -> hero.
 * Cancellable at any time.
 */
export function useTour(actions: TourActions) {
  const [isTourActive, setIsTourActive] = useState(false);
  const timersRef = useRef<number[]>([]);
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  const stopTour = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsTourActive(false);
    actionsRef.current.setMenuOpen(false);
    actionsRef.current.setSkillsBookOpen(undefined);
    actionsRef.current.setSkillsPageFlipped(undefined);
    actionsRef.current.setResumeBookOpen(undefined);
  }, []);

  const startTour = useCallback(() => {
    stopTour();
    setIsTourActive(true);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    const a = actionsRef.current;

    schedule(100, () => a.goToScene('hero'));
    schedule(2000, () => a.setMenuOpen(true));
    schedule(3600, () => {
      a.setMenuOpen(false);
      a.goToScene('skills-book');
      a.setSkillsBookOpen(true);
    });
    schedule(4800, () => a.setSkillsPageFlipped(true));
    schedule(6400, () => {
      a.setSkillsBookOpen(undefined);
      a.setSkillsPageFlipped(undefined);
      a.goToScene('debug-game');
    });
    schedule(8600, () => a.goToScene('resume-monitor'));
    schedule(10800, () => a.goToScene('projects'));
    schedule(13000, () => a.goToScene('case-study'));
    schedule(15200, () => a.goToScene('journey'));
    schedule(17600, () => a.goToScene('contact'));
    schedule(20000, () => {
      a.goToScene('resume-book');
      a.setResumeBookOpen(true);
    });
    schedule(22400, () => {
      a.setResumeBookOpen(undefined);
      a.goToScene('hero');
      setIsTourActive(false);
    });
  }, [stopTour]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return { isTourActive, startTour, stopTour };
}
