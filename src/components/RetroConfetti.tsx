import React, {useEffect, useRef} from 'react';
import {Trophy} from 'lucide-react';
import {GameId} from '../types/club';

export interface HighScoreCelebration {
  id: number;
  game: GameId;
  gameTitle: string;
  scoreText: string;
}

interface RetroConfettiProps {
  celebration: HighScoreCelebration | null;
  onComplete?: (id: number) => void;
}

type ParticleShape = 'rect' | 'diamond' | 'star' | 'chip' | 'suit';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  color: string;
  accentColor: string;
  shape: ParticleShape;
  suit?: '♠' | '♥' | '♦' | '♣';
  age: number;
  maxAge: number;
  delay: number;
}

// Core 1970s-80s Retro Card Club palette (warm, bold, zero neon)
const RETRO_COLORS = [
  '#D95D39', // Burnt orange
  '#E5A93B', // Mustard yellow
  '#F6EFE2', // Warm cream
  '#3E8A63', // Muted green
  '#B9382C', // Brick red
  '#1E6B70', // Deep lounge teal
];

const INK_COLOR = '#1E1B18';
const SUITS: ('♠' | '♥' | '♦' | '♣')[] = ['♠', '♥', '♦', '♣'];
const SHAPES: ParticleShape[] = ['rect', 'rect', 'diamond', 'star', 'chip', 'suit'];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createBurstParticles(width: number, height: number): ConfettiParticle[] {
  const particles: ConfettiParticle[] = [];
  const isCompact = width < 640;
  const totalCount = isCompact ? 76 : 108;

  for (let i = 0; i < totalCount; i += 1) {
    // Split across left cannon, right cannon, and top center shower
    const lane = i % 3;
    const isSecondWave = i >= Math.floor(totalCount * 0.62);

    let x = width * 0.5;
    let y = height * 0.35;
    let vx = 0;
    let vy = 0;

    if (lane === 0) {
      // Left lounge cannon
      x = width * randomBetween(0.06, 0.22);
      y = height * randomBetween(0.58, 0.76);
      vx = randomBetween(isCompact ? 180 : 260, isCompact ? 460 : 660);
      vy = randomBetween(isCompact ? -680 : -820, isCompact ? -420 : -520);
    } else if (lane === 1) {
      // Right lounge cannon
      x = width * randomBetween(0.78, 0.94);
      y = height * randomBetween(0.58, 0.76);
      vx = -randomBetween(isCompact ? 180 : 260, isCompact ? 460 : 660);
      vy = randomBetween(isCompact ? -680 : -820, isCompact ? -420 : -520);
    } else {
      // Upper overhead retro shower
      x = width * randomBetween(0.14, 0.86);
      y = height * randomBetween(-0.04, 0.08);
      vx = randomBetween(-140, 140);
      vy = randomBetween(90, 260);
    }

    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = RETRO_COLORS[Math.floor(Math.random() * RETRO_COLORS.length)];
    const accentColor = color === '#F6EFE2' ? '#D95D39' : '#F6EFE2';
    const suit = shape === 'suit' ? SUITS[Math.floor(Math.random() * SUITS.length)] : undefined;

    particles.push({
      x,
      y,
      vx,
      vy,
      size:
        shape === 'chip' || shape === 'star' || shape === 'suit'
          ? randomBetween(11, 16)
          : randomBetween(9, 15),
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-5.5, 5.5),
      flip: randomBetween(0, Math.PI * 2),
      flipSpeed: randomBetween(4.5, 9.5),
      swayPhase: randomBetween(0, Math.PI * 2),
      swaySpeed: randomBetween(2.2, 4.4),
      swayAmp: randomBetween(18, 52),
      color,
      accentColor,
      shape,
      suit,
      age: 0,
      maxAge: randomBetween(2.15, 2.95),
      delay: isSecondWave ? randomBetween(0.12, 0.28) : randomBetween(0, 0.08),
    });
  }

  return particles;
}

function drawStar(ctx: CanvasRenderingContext2D, radius: number) {
  const spikes = 5;
  const inner = radius * 0.46;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawParticle(ctx: CanvasRenderingContext2D, p: ConfettiParticle, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  // Retro tumbling card-stock scale effect
  const flipScale = 0.35 + Math.abs(Math.cos(p.flip)) * 0.65;
  ctx.scale(1, flipScale);

  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK_COLOR;

  // Crisp hard offset ink shadow (zero blur — matches retro-panel aesthetic)
  if (p.shape === 'rect') {
    const w = p.size * 1.25;
    const h = p.size * 0.72;
    ctx.fillStyle = INK_COLOR;
    ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w, h);
    ctx.fillStyle = p.color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
  } else if (p.shape === 'diamond') {
    const r = p.size * 0.78;
    ctx.beginPath();
    ctx.moveTo(2, -r + 2);
    ctx.lineTo(r * 0.8 + 2, 2);
    ctx.lineTo(2, r + 2);
    ctx.lineTo(-r * 0.8 + 2, 2);
    ctx.closePath();
    ctx.fillStyle = INK_COLOR;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.8, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.8, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.stroke();
  } else if (p.shape === 'star') {
    const r = p.size * 0.72;
    ctx.save();
    ctx.translate(2, 2);
    drawStar(ctx, r);
    ctx.fillStyle = INK_COLOR;
    ctx.fill();
    ctx.restore();

    drawStar(ctx, r);
    ctx.fillStyle = p.color === '#1E6B70' ? '#E5A93B' : p.color;
    ctx.fill();
    ctx.stroke();
  } else if (p.shape === 'chip') {
    const r = p.size * 0.64;
    // Offset shadow
    ctx.beginPath();
    ctx.arc(2, 2, r, 0, Math.PI * 2);
    ctx.fillStyle = INK_COLOR;
    ctx.fill();

    // Outer clay chip body
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.stroke();

    // Inner cream inlay ring
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = p.accentColor;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (p.shape === 'suit' && p.suit) {
    const box = p.size * 1.15;
    const half = box / 2;
    // Mini retro card stamp
    ctx.fillStyle = INK_COLOR;
    ctx.fillRect(-half + 2, -half + 2, box, box);

    ctx.fillStyle = '#F6EFE2';
    ctx.fillRect(-half, -half, box, box);
    ctx.strokeRect(-half, -half, box, box);

    ctx.fillStyle = p.suit === '♥' || p.suit === '♦' ? '#B9382C' : INK_COLOR;
    ctx.font = `bold ${Math.round(p.size * 0.88)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.suit, 0, 1);
  }

  ctx.restore();
}

export const RetroConfetti: React.FC<RetroConfettiProps> = ({celebration, onComplete}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!celebration) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const celebrationId = celebration.id;

    if (prefersReducedMotion) {
      const fallbackTimer = window.setTimeout(() => {
        onCompleteRef.current?.(celebrationId);
      }, 2400);
      return () => window.clearTimeout(fallbackTimer);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles = createBurstParticles(width, height);
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedTotal = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedTotal += dt;

      ctx.clearRect(0, 0, width, height);

      let activeCount = 0;
      const gravity = 820;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (elapsedTotal < p.delay) {
          activeCount += 1;
          continue;
        }

        p.age += dt;
        if (p.age >= p.maxAge || p.y > height + 40) {
          continue;
        }

        activeCount += 1;

        // Air resistance & gravity
        const drag = Math.pow(0.985, dt * 60);
        p.vx *= drag;
        p.vy = p.vy * Math.pow(0.992, dt * 60) + gravity * dt;

        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.flip += p.flipSpeed * dt;

        // Crisp fade only during final 22% of lifetime
        const lifeRatio = p.age / p.maxAge;
        const alpha = lifeRatio > 0.78 ? Math.max(0, 1 - (lifeRatio - 0.78) / 0.22) : 1;

        drawParticle(ctx, p, alpha);
      }

      if (activeCount > 0 && elapsedTotal < 3.4) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        onCompleteRef.current?.(celebrationId);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [celebration]);

  if (!celebration) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
      aria-live="polite"
      role="status"
    >
      {/* Crisp High-DPI Retro Particle Confetti Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Retro Club High-Score Stamp Banner */}
      <div className="absolute top-16 sm:top-20 inset-x-0 flex justify-center px-4">
        <div
          key={celebration.id}
          className="animate-highscore-pop rounded-2xl bg-[#E5A93B] text-[#1E1B18] retro-panel px-5 py-2.5 flex items-center gap-3 max-w-full"
        >
          <div className="w-9 h-9 rounded-xl bg-[#D95D39] text-[#F6EFE2] border-[2.5px] border-[#1E1B18] shadow-[2px_2px_0_#1E1B18] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-[var(--font-display)] text-sm sm:text-base leading-tight tracking-wide text-[#1E1B18]">
              NEW HIGH SCORE!
            </div>
            <div className="font-[var(--font-mono)] font-bold text-xs text-[#1E1B18]/85 truncate">
              {celebration.gameTitle} · {celebration.scoreText}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
