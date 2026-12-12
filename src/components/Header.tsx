import { useEffect, useState } from 'react';
import { OWNER } from '../data/portfolio';

interface HeaderProps {
  onOpenMenu: () => void;
  onStartTour: () => void;
  onStopTour: () => void;
  isTourActive: boolean;
  onGoHome: () => void;
}

function formatLocalTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: OWNER.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function SignatureLogo({ className = 'h-7 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 156 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={OWNER.name}
    >
      <path
        d="M8 34C11 22 15 9 19 8C22 7 21 31 24 32C28 33 34 11 37 11C40 11 36 29 41 29C45 29 49 18 53 19C56 20 53 29 58 29C63 29 70 11 73 10C75 9 69 30 75 30C80 30 85 18 90 19C94 20 91 29 97 29C103 29 109 12 114 11C118 10 113 30 120 29C126 28 134 19 145 18"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 37C46 34 94 33 142 35"
        stroke="#FFB45A"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

export function Header({
  onOpenMenu,
  onStartTour,
  onStopTour,
  isTourActive,
  onGoHome,
}: HeaderProps) {
  const [localTime, setLocalTime] = useState<string>(() => formatLocalTime());

  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(formatLocalTime());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 px-5 sm:px-8 lg:px-12 pb-3 flex items-center justify-between pointer-events-none"
      style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}
    >
      {/* Left: Signature + Tour pill */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[44px] flex items-center text-white hover:text-[#FFB45A] transition-colors rounded-[var(--r-sm)] px-1"
          aria-label="Return to Home"
        >
          <SignatureLogo className="h-7 sm:h-8 w-auto" />
        </button>

        <button
          type="button"
          onClick={isTourActive ? onStopTour : onStartTour}
          className={`min-h-[34px] px-3.5 py-1 rounded-full text-[11px] font-mono-label transition-colors active:scale-95 ${
            isTourActive
              ? 'bg-[#FFB45A] text-[#07080D]'
              : 'bg-[#F28C28] text-[#07080D] hover:bg-[#FFB45A]'
          }`}
          aria-pressed={isTourActive}
        >
          {isTourActive ? 'Stop Tour' : 'Tour'}
        </button>
      </div>

      {/* Center status line */}
      <div className="hidden md:flex items-center gap-2.5 text-[11px] font-mono-label text-white/65 pointer-events-auto">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span>
          {OWNER.statusText} · {OWNER.city} · {localTime}
        </span>
      </div>

      {/* Right: Menu */}
      <div className="pointer-events-auto">
        <button
          type="button"
          onClick={onOpenMenu}
          className="min-h-[44px] min-w-[44px] px-3 flex items-center justify-center text-xs sm:text-sm font-mono-label text-white/85 hover:text-[#FFB45A] transition-colors rounded-full"
          aria-label="Open navigation menu"
        >
          Menu
        </button>
      </div>
    </header>
  );
}
