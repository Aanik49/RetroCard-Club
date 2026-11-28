import React, {useEffect, useState} from 'react';
import {ChipSkinId} from '../types/club';
import {ChipTokenSvg} from './ChipDisplay';

interface SplashScreenProps {
  chipSkin?: ChipSkinId;
  onDone: () => void;
}

/**
 * Exact match to the user's Retro Card Club Splash mockup:
 * Locked h-[100dvh] non-scrolling frame (full-bleed on mobile, sleek centered portrait shell on desktop)
 * - Deep teal halftone canvas with radiating 1970s sunburst rays
 * - Tilted warm-cream Lobster script "Retro Card Club" with thick ink outline & brick-red 3D extruded shadow
 * - Iconic red-and-cream 5-point star clay poker chip centered right below
 * - "Four Games. One Club. / Play · Win · Collect"
 * - Smooth animated golden-mustard loading pill bar + "Loading..."
 * - Layered sweeping retro wave ribbons along the bottom edge
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  chipSkin = 'classic-clay',
  onDone,
}) => {
  const [progress, setProgress] = useState(14);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1650;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round(14 + (elapsed / duration) * 86));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setFading(true);
        window.setTimeout(() => onDone(), 300);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onDone();
      }}
      aria-label="Enter Retro Card Club"
      className={`fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden bg-[#082225] flex items-center justify-center cursor-pointer select-none transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Portrait Device Frame matching mockup ratio (full screen on phones, centered on desktop) */}
      <div className="relative h-full w-full sm:max-w-[460px] overflow-hidden bg-[#0E464B] flex flex-col items-center justify-between sm:border-x-[3px] sm:border-[#1E1B18] sm:shadow-[0_0_70px_rgba(0,0,0,0.75)]">
        {/* Radiating 1970s Sunburst Beams + Halftone Grain */}
        <svg
          viewBox="0 0 600 1066"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="splashTealDepth" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#165E64" />
              <stop offset="58%" stopColor="#0E4449" />
              <stop offset="100%" stopColor="#082A2E" />
            </radialGradient>
            <pattern id="splashHalftone" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="1.3" fill="#061D20" opacity="0.34" />
            </pattern>
          </defs>

          <rect width="600" height="1066" fill="url(#splashTealDepth)" />

          {/* Radiating retro sunburst beams emanating behind the logo */}
          <g transform="translate(300 410)">
            {[
              {angle: -172, color: '#B9382C', span: 15},
              {angle: -154, color: '#D95D39', span: 16},
              {angle: -135, color: '#E5A93B', span: 15},
              {angle: -116, color: '#18636A', span: 19},
              {angle: -94, color: '#E5A93B', span: 16},
              {angle: -74, color: '#18636A', span: 19},
              {angle: -54, color: '#E5A93B', span: 15},
              {angle: -35, color: '#D95D39', span: 16},
              {angle: -16, color: '#B9382C', span: 15},
              {angle: 14, color: '#175E65', span: 15},
              {angle: 50, color: '#175E65', span: 15},
              {angle: 86, color: '#175E65', span: 15},
              {angle: 122, color: '#175E65', span: 15},
              {angle: 156, color: '#175E65', span: 15},
            ].map((ray, i) => {
              const a1 = ((ray.angle - ray.span / 2) * Math.PI) / 180;
              const a2 = ((ray.angle + ray.span / 2) * Math.PI) / 180;
              const r = 820;
              const x1 = Math.cos(a1) * r;
              const y1 = Math.sin(a1) * r;
              const x2 = Math.cos(a2) * r;
              const y2 = Math.sin(a2) * r;
              return (
                <polygon
                  key={i}
                  points={`0,0 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                  fill={ray.color}
                  opacity={ray.color.startsWith('#1') ? 0.55 : 0.94}
                />
              );
            })}
          </g>

          <rect width="600" height="1066" fill="url(#splashHalftone)" />

          {/* 4-point retro mustard sparkles */}
          {[
            {x: 105, y: 270, s: 13},
            {x: 500, y: 265, s: 11},
            {x: 120, y: 580, s: 15},
            {x: 485, y: 565, s: 12},
            {x: 525, y: 655, s: 8},
          ].map((star, idx) => (
            <path
              key={idx}
              d={`M ${star.x} ${star.y - star.s} Q ${star.x} ${star.y} ${star.x + star.s} ${star.y} Q ${star.x} ${star.y} ${star.x} ${star.y + star.s} Q ${star.x} ${star.y} ${star.x - star.s} ${star.y} Q ${star.x} ${star.y} ${star.x} ${star.y - star.s} Z`}
              fill="#F2C14E"
              opacity="0.92"
            />
          ))}
        </svg>

        {/* Top breathing space */}
        <div className="shrink-0 h-[10vh]" />

        {/* Center Lockup */}
        <div className="relative z-10 flex flex-col items-center px-6 w-full animate-card-pop">
          <svg
            viewBox="0 0 460 210"
            className="w-[84%] max-w-[340px] h-auto overflow-visible"
            role="img"
            aria-label="Retro Card Club"
          >
            <g transform="rotate(-7 230 105)">
              <text
                x="234"
                y="98"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="94"
                fill="#1E1B18"
                stroke="#1E1B18"
                strokeWidth="22"
                strokeLinejoin="round"
              >
                Retro
              </text>
              <text
                x="234"
                y="180"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="84"
                fill="#1E1B18"
                stroke="#1E1B18"
                strokeWidth="22"
                strokeLinejoin="round"
              >
                Card Club
              </text>

              <text
                x="230"
                y="94"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="94"
                fill="#C83E21"
                stroke="#C83E21"
                strokeWidth="15"
                strokeLinejoin="round"
              >
                Retro
              </text>
              <text
                x="230"
                y="176"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="84"
                fill="#C83E21"
                stroke="#C83E21"
                strokeWidth="15"
                strokeLinejoin="round"
              >
                Card Club
              </text>

              <text
                x="228"
                y="88"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="94"
                fill="#F6E7C8"
                stroke="#1E1B18"
                strokeWidth="8"
                paintOrder="stroke"
                strokeLinejoin="round"
              >
                Retro
              </text>
              <text
                x="228"
                y="170"
                textAnchor="middle"
                fontFamily="Lobster, cursive"
                fontSize="84"
                fill="#F6E7C8"
                stroke="#1E1B18"
                strokeWidth="8"
                paintOrder="stroke"
                strokeLinejoin="round"
              >
                Card Club
              </text>
            </g>
          </svg>

          {/* Red & Cream 5-Point Star Clay Chip */}
          <div className="-mt-3 rounded-full shadow-[0_7px_0_rgba(12,20,22,0.58)]">
            <ChipTokenSvg skin={chipSkin} size={86} />
          </div>

          {/* Tagline */}
          <div className="mt-6 text-center">
            <p className="font-[var(--font-vintage)] font-extrabold text-[22px] text-[#F6EFE2] tracking-tight leading-snug drop-shadow-[0_3px_0_#0A2225]">
              Four Games. One Club.
            </p>
            <p className="mt-0.5 font-[var(--font-vintage)] font-bold text-lg text-[#F6EFE2]/95 tracking-wide drop-shadow-[0_2px_0_#0A2225]">
              Play · Win · Collect
            </p>
          </div>

          {/* Golden Loading Pill Bar */}
          <div className="mt-7 w-[78%] max-w-[290px]">
            <div className="h-[18px] rounded-full bg-[#092427] border-[2.5px] border-[#E5A93B]/85 p-[2px] shadow-[0_3px_0_#1E1B18] overflow-hidden">
              <div
                style={{width: `${progress}%`}}
                className="h-full rounded-full bg-gradient-to-b from-[#FCE08B] via-[#F2B738] to-[#D98A1A] transition-[width] duration-100"
              />
            </div>
            <p className="mt-2 text-center font-[var(--font-sans)] font-bold text-sm text-[#F6EFE2]/90">
              Loading...
            </p>
          </div>
        </div>

        {/* Sweeping Bottom Retro Wave Ribbons */}
        <div className="relative z-10 w-full h-16 sm:h-20 shrink-0 overflow-hidden pointer-events-none">
          <svg
            viewBox="0 0 600 110"
            preserveAspectRatio="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <path
              d="M0,44 C150,104 310,102 450,52 C525,24 570,14 600,10 L600,110 L0,110 Z"
              fill="#B9382C"
            />
            <path
              d="M0,60 C160,114 320,110 465,64 C535,38 575,28 600,24 L600,110 L0,110 Z"
              fill="#D95D39"
            />
            <path
              d="M0,76 C170,122 330,116 480,76 C545,54 580,44 600,40 L600,110 L0,110 Z"
              fill="#E5A93B"
            />
            <path
              d="M0,92 C180,124 345,118 495,90 C555,74 585,66 600,62 L600,110 L0,110 Z"
              fill="#F6E7C8"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
