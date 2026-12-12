import { useEffect, useState } from 'react';
import { MONITOR_CODE_LINES, OWNER } from '../data/portfolio';

interface MonitorScreenProps {
  isDollied: boolean;
  prefersReducedMotion?: boolean;
  onStartDebugRun: () => void;
  onOpenPdf: () => void;
}

export function MonitorScreen({
  isDollied,
  prefersReducedMotion = false,
  onStartDebugRun,
  onOpenPdf,
}: MonitorScreenProps) {
  const [booted, setBooted] = useState(prefersReducedMotion);

  // Signature moment (a): Monitor boot — reveal lines via CSS/ref without 13 React re-renders
  useEffect(() => {
    if (prefersReducedMotion) {
      setBooted(true);
      return;
    }
    const id = window.setTimeout(() => setBooted(true), 1200);
    return () => window.clearTimeout(id);
  }, [prefersReducedMotion]);

  return (
    <div className="w-full h-full mat-glass-screen text-white flex flex-col justify-between p-5 sm:p-6 overflow-hidden select-none rounded-[6px]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F28C28]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F3D66B]" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 font-mono text-[13px] text-white/60">engineer.ts</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartDebugRun();
            }}
            className={`px-3.5 py-1.5 rounded-full bg-[#F28C28] text-[#07080D] font-mono text-[11px] font-semibold hover:bg-[#FFB45A] transition-colors ${
              isDollied ? 'opacity-100' : 'opacity-85 hover:opacity-100'
            }`}
          >
            DEBUG RUN
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPdf();
            }}
            className="px-3.5 py-1.5 rounded-full bg-white/10 text-white font-mono text-[11px] hover:bg-white/20 transition-colors"
          >
            RÉSUMÉ.PDF
          </button>
        </div>
      </div>

      <pre className="my-auto font-mono text-[14px] leading-[1.58] text-[#F3E9DC]/92 overflow-hidden whitespace-pre-wrap">
        {MONITOR_CODE_LINES.map((line, idx) => (
          <div
            key={idx}
            className="flex gap-3"
            style={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: 0,
                    animation: `boot-line 0.18s ease-out ${idx * 75}ms forwards`,
                  }
            }
          >
            <span className="text-white/25 w-5 text-right select-none tabular-nums">{idx + 1}</span>
            <span
              className={
                line.includes('engineer') || line.includes('};')
                  ? 'text-[#FFB45A]'
                  : line.includes(':')
                  ? 'text-[#F3E9DC]'
                  : 'text-sky-300/90'
              }
            >
              {line}
            </span>
          </div>
        ))}
      </pre>

      <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[12px] text-white/55">
        <span>{OWNER.city}</span>
        <span className="text-[#FFB45A]">{booted ? '● LIVE' : '● BOOTING...'}</span>
      </div>
    </div>
  );
}

export function ResumePdfViewer({ onClose }: { onClose: () => void }) {
  return (
    <section
      aria-label="Résumé PDF Viewer"
      className="relative w-full h-full flex items-center justify-center p-4 sm:p-8 pt-20 pb-20"
    >
      <div
        aria-hidden="true"
        className="hidden md:block absolute top-24 left-8 w-28 h-28 rounded-[var(--r-sm)] bg-[#F3D66B] text-[#07080D] p-3.5 shadow-[var(--shadow-x)_var(--shadow-y)_24px_rgba(0,0,0,0.45)] -rotate-6 font-mono text-[11px]"
      >
        B.Sc IT · 9.33 CGPA
      </div>

      <div className="w-full h-full max-w-4xl mat-glass-screen rounded-[var(--r-xl)] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-[11px] text-[#FFB45A]">
              Nitya_Patel_Resume.pdf
            </span>
            <span className="font-mono text-[11px] text-white/50 tabular-nums">Page 1 / 1</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 font-mono-label text-[10px] text-white"
          >
            Close [Esc]
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#07080D]/60 flex justify-center">
          <article className="w-full max-w-2xl mat-paper rounded-[var(--r-md)] p-6 sm:p-10 space-y-5 text-xs sm:text-[13px] leading-relaxed h-fit">
            <header className="text-center border-b border-black/15 pb-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
                {OWNER.name}
              </h2>
              <p className="text-neutral-700 mt-1">
                {OWNER.city} · {OWNER.phone} · {OWNER.email}
              </p>
              <p className="text-[#5A1426] text-[11px] mt-0.5 font-medium">
                linkedin.com/in/nitya-patel-364363319 · github.com/NPatel-ui
              </p>
            </header>

            <section>
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-neutral-800 border-b border-black/15 pb-1 mb-2">
                Professional Summary
              </h3>
              <p className="text-neutral-800">{OWNER.bio}</p>
            </section>

            <section>
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-neutral-800 border-b border-black/15 pb-1 mb-2">
                Projects
              </h3>
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between font-semibold">
                    <span>ChurnSense AI: Customer Churn Prediction</span>
                    <span className="text-neutral-600">Jan 2026</span>
                  </div>
                  <ul className="list-disc pl-5 text-neutral-800 mt-1 space-y-0.5">
                    <li>Built customer churn model on IBM Telco dataset using Scikit-learn MLPClassifier.</li>
                    <li>Achieved 79.38% test accuracy and 0.8530 ROC-AUC.</li>
                  </ul>
                </div>
                <div>
                  <div className="flex justify-between font-semibold">
                    <span>AQI Forecaster with Personal Health Advisor</span>
                    <span className="text-neutral-600">Python · FastAPI</span>
                  </div>
                  <ul className="list-disc pl-5 text-neutral-800 mt-1 space-y-0.5">
                    <li>Engineered 17 temporal &amp; pollutant features on 2015–2020 Indian air-quality data.</li>
                    <li>MAE of 22.34 (Test A) and 17.08 (Test B), served via FastAPI endpoint.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-neutral-800 border-b border-black/15 pb-1 mb-2">
                Work Experience &amp; Education
              </h3>
              <div className="space-y-1.5 text-neutral-800">
                <div className="flex justify-between gap-2">
                  <span>
                    <strong>{OWNER.experience.role}</strong>, {OWNER.experience.company}
                  </span>
                  <span className="text-neutral-600 shrink-0">{OWNER.experience.period}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>
                    <strong>{OWNER.education.degree}</strong>, {OWNER.education.institution}
                  </span>
                  <span className="text-neutral-600 shrink-0">{OWNER.education.expected}</span>
                </div>
                <p className="text-neutral-700">CGPA: {OWNER.education.cgpa}</p>
              </div>
            </section>

            <section>
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-neutral-800 border-b border-black/15 pb-1 mb-2">
                Certifications
              </h3>
              <ul className="list-disc pl-5 text-neutral-800 space-y-0.5">
                {OWNER.certifications.map((cert) => (
                  <li key={cert}>{cert}</li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </div>
    </section>
  );
}
