import { useEffect, useRef } from 'react';

interface DebugRunGameProps {
  onExit: () => void;
}

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  broken: boolean;
}

export function DebugRunGame({ onExit }: DebugRunGameProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreElRef = useRef<HTMLSpanElement>(null);
  const bricksElRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sec = sectionRef.current;
    if (!canvas || !sec) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 300;
    const GROUND_Y = 252;

    // Cap devicePixelRatio at 2
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pre-build background gradient once
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0B1330');
    bgGrad.addColorStop(1, '#101C4A');

    // 32 orange bricks (8 cols x 4 rows)
    const bricks: Brick[] = [];
    const cols = 8;
    const rows = 4;
    const bw = 46;
    const bh = 14;
    const gap = 8;
    const startX = (W - (cols * bw + (cols - 1) * gap)) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: startX + c * (bw + gap),
          y: 44 + r * (bh + 8),
          w: bw,
          h: bh,
          broken: false,
        });
      }
    }

    const player = {
      x: 70,
      y: GROUND_Y - 22,
      w: 18,
      h: 22,
      vx: 0,
      vy: 0,
      onGround: true,
    };

    const enemy = {
      x: 340,
      y: GROUND_Y - 18,
      w: 22,
      h: 18,
      vx: -1.6,
    };

    const ball = {
      x: 240,
      y: 190,
      r: 5,
      vx: 2.6,
      vy: -2.8,
    };

    const statsRef = { score: 0, broken: 0 };
    const keys: Record<string, boolean> = {};

    const updateHud = () => {
      if (bricksElRef.current) bricksElRef.current.textContent = `${statsRef.broken}/32`;
      if (scoreElRef.current) {
        scoreElRef.current.textContent = `SCORE ${String(statsRef.score).padStart(5, '0')}`;
      }
    };
    updateHud();

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keys[e.key] = true;
      if (e.key === 'Escape') onExit();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let isVisible = true;
    let isPaused = document.hidden;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_STEP = 1000 / 60;

    const stepPhysics = () => {
      player.vx = 0;
      if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.vx = -3.4;
      if (keys['ArrowRight'] || keys['d'] || keys['D']) player.vx = 3.4;
      if ((keys['ArrowUp'] || keys[' '] || keys['w'] || keys['W']) && player.onGround) {
        player.vy = -8.2;
        player.onGround = false;
      }

      player.vy += 0.42;
      player.x = Math.max(12, Math.min(W - player.w - 12, player.x + player.vx));
      player.y += player.vy;
      if (player.y >= GROUND_Y - player.h) {
        player.y = GROUND_Y - player.h;
        player.vy = 0;
        player.onGround = true;
      }

      enemy.x += enemy.vx;
      if (enemy.x <= 24 || enemy.x + enemy.w >= W - 24) {
        enemy.vx *= -1;
      }

      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.x - ball.r < 8 || ball.x + ball.r > W - 8) ball.vx *= -1;
      if (ball.y - ball.r < 12) ball.vy *= -1;
      if (ball.y + ball.r > GROUND_Y) {
        ball.y = GROUND_Y - ball.r;
        ball.vy = -Math.abs(ball.vy);
      }

      if (
        ball.x + ball.r > player.x &&
        ball.x - ball.r < player.x + player.w &&
        ball.y + ball.r > player.y &&
        ball.y - ball.r < player.y + player.h
      ) {
        ball.vy = -Math.abs(ball.vy);
        ball.vx += player.vx * 0.25;
      }

      for (const b of bricks) {
        if (b.broken) continue;
        if (
          ball.x + ball.r > b.x &&
          ball.x - ball.r < b.x + b.w &&
          ball.y + ball.r > b.y &&
          ball.y - ball.r < b.y + b.h
        ) {
          b.broken = true;
          ball.vy *= -1;
          statsRef.broken += 1;
          statsRef.score += 125;
          updateHud();
          break;
        }
      }
    };

    const draw = () => {
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, GROUND_Y, W, 3);

      for (const b of bricks) {
        if (b.broken) continue;
        ctx.fillStyle = '#F28C28';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = '#FFB45A';
        ctx.fillRect(b.x, b.y, b.w, 3);
      }

      ctx.fillStyle = '#F3E9DC';
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = '#FFB45A';
      ctx.fillRect(player.x + 2, player.y + 3, player.w - 4, 6);
      ctx.fillStyle = '#07080D';
      ctx.fillRect(player.x + 11, player.y + 5, 3, 3);

      ctx.fillStyle = '#9333EA';
      ctx.fillRect(enemy.x, enemy.y + 4, enemy.w, enemy.h - 4);
      ctx.fillRect(enemy.x + 3, enemy.y, enemy.w - 6, 4);
      ctx.fillStyle = '#F3D66B';
      ctx.fillRect(enemy.x + 5, enemy.y + 7, 3, 3);
      ctx.fillRect(enemy.x + 14, enemy.y + 7, 3, 3);

      ctx.fillStyle = '#FFB45A';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      if (isPaused || !isVisible) {
        rafId = 0;
        return;
      }
      const delta = Math.min(now - lastTime, 100);
      lastTime = now;
      accumulator += delta;
      while (accumulator >= FIXED_STEP) {
        stepPhysics();
        accumulator -= FIXED_STEP;
      }
      draw();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && !isPaused && isVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused) startLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.1 }
    );

    io.observe(sec);
    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onExit]);

  return (
    <section
      ref={sectionRef}
      aria-label="Debug Run mini-game"
      className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 pt-20 pb-20"
    >
      <div
        aria-hidden="true"
        className="hidden sm:block absolute top-24 left-6 w-22 h-22 rounded-[var(--r-sm)] bg-[#F3D66B] text-[#07080D] p-2.5 shadow-[8px_12px_20px_rgba(0,0,0,0.45)] -rotate-6 font-mono text-[10px] leading-tight"
      >
        TODO: fix prod bug before 2am
      </div>
      <div
        aria-hidden="true"
        className="hidden sm:block absolute bottom-20 right-6 w-22 h-22 rounded-[var(--r-sm)] bg-[#F28C28] text-[#07080D] p-2.5 shadow-[8px_12px_20px_rgba(0,0,0,0.45)] rotate-6 font-mono text-[10px] leading-tight"
      >
        ← → Move
        <br />
        Space Jump
      </div>

      <div className="relative w-full max-w-2xl mat-glass-screen rounded-[var(--r-xl)] p-4 sm:p-5">
        <div className="flex items-center justify-between mb-2.5 font-mono-label text-[11px]">
          <div className="flex items-center gap-3">
            <span className="text-[#FFB45A]">DEBUG RUN</span>
            <span ref={bricksElRef} className="text-white/75 tabular-nums">
              0/32
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span ref={scoreElRef} className="text-white tabular-nums">
              SCORE 00000
            </span>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[36px] px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[10px]"
            >
              Exit [Esc]
            </button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={480}
          height={300}
          className="w-full h-auto rounded-[var(--r-md)] border border-white/10 block"
        />

        <p className="mt-2.5 text-center font-mono-label text-[10px] text-white/50">
          Use Arrow Keys / A-D to move · Space / W to jump · Bounce the amber orb into bricks
        </p>
      </div>
    </section>
  );
}
