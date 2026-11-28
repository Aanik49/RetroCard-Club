import React from 'react';
import {ChipSkinId} from '../types/club';

interface ChipTokenProps {
  skin: ChipSkinId;
  size?: number;
  className?: string;
}

const SKIN_STYLES: Record<
  ChipSkinId,
  {outer: string; stripe: string; inner: string; star: string; text: string; counterBg: string}
> = {
  'classic-clay': {
    outer: '#C83B24',
    stripe: '#F6E7C8',
    inner: '#D4472B',
    star: '#F6E7C8',
    text: '#1E1B18',
    counterBg: '#E5A93B',
  },
  'mustard-gold': {
    outer: '#EAB308',
    stripe: '#1E1B18',
    inner: '#D49A00',
    star: '#FEF3C7',
    text: '#1E1B18',
    counterBg: '#F2C14E',
  },
  'burnt-sunset': {
    outer: '#D95D39',
    stripe: '#F6EFE2',
    inner: '#B84423',
    star: '#E5A93B',
    text: '#F6EFE2',
    counterBg: '#D95D39',
  },
  'checkered-lounge': {
    outer: '#144B4F',
    stripe: '#F6EFE2',
    inner: '#0E3538',
    star: '#E5A93B',
    text: '#F6EFE2',
    counterBg: '#195E63',
  },
  'holiday-ribbon': {
    outer: '#3E8A63',
    stripe: '#B9382C',
    inner: '#2A6345',
    star: '#F6EFE2',
    text: '#F6EFE2',
    counterBg: '#3E8A63',
  },
};

export const ChipTokenSvg: React.FC<ChipTokenProps> = ({skin, size = 28, className = ''}) => {
  const palette = SKIN_STYLES[skin] ?? SKIN_STYLES['classic-clay'];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`shrink-0 drop-shadow-[0_2px_0_rgba(30,27,24,0.85)] ${className}`}
      aria-hidden="true"
    >
      {/* Outer clay body */}
      <circle cx="24" cy="24" r="21" fill={palette.outer} stroke="#1E1B18" strokeWidth="3" />
      {/* 8 classic edge stripes */}
      <circle
        cx="24"
        cy="24"
        r="17.2"
        fill="none"
        stroke={palette.stripe}
        strokeWidth="4.6"
        strokeDasharray="6.8 6.7"
      />
      {/* Inner recessed ring */}
      <circle cx="24" cy="24" r="13.2" fill={palette.inner} stroke="#F6E7C8" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="13.8" fill="none" stroke="#1E1B18" strokeWidth="1.2" />
      {/* Classic 5-point star center matching mockup */}
      <polygon
        points="24,14.5 26.6,20.5 33,21 28.1,25.2 29.6,31.5 24,28 18.4,31.5 19.9,25.2 15,21 21.4,20.5"
        fill={palette.star}
        stroke="#1E1B18"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface ChipCounterProps {
  chips: number;
  skin: ChipSkinId;
  compact?: boolean;
  onClick?: () => void;
}

export const ChipCounter: React.FC<ChipCounterProps> = ({
  chips,
  skin,
  compact = false,
  onClick,
}) => {
  const palette = SKIN_STYLES[skin] ?? SKIN_STYLES['classic-clay'];
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      style={{backgroundColor: palette.counterBg, color: palette.text}}
      className={`inline-flex items-center gap-2 rounded-xl retro-panel-sm whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
      } ${onClick ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''}`}
      title="Club Chip Balance"
    >
      <ChipTokenSvg skin={skin} size={compact ? 22 : 26} />
      <span
        className={`font-[var(--font-mono)] font-bold tabular-nums tracking-tight ${
          compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
        }`}
      >
        {chips.toLocaleString()}
      </span>
    </Tag>
  );
};
