import React, {useId} from 'react';
import {CardBackId, CardFaceId, PlayingCard, Suit} from '../types/club';
import {formatRank, isRedSuit, suitSymbol} from '../utils/cards';

interface PlayingCardViewProps {
  card?: PlayingCard;
  faceDown?: boolean;
  cardBack?: CardBackId;
  cardFace?: CardFaceId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'poker-sm' | 'poker-md';
  selected?: boolean;
  highlighted?: boolean;
  dimmed?: boolean;
  matched?: boolean;
  badgeText?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

const SIZE_CLASSES: Record<
  'xs' | 'sm' | 'md' | 'lg' | 'poker-sm' | 'poker-md',
  string
> = {
  xs: 'w-14 h-20 rounded-lg',
  sm: 'w-[4.15rem] h-[5.85rem] sm:w-[4.75rem] sm:h-[6.75rem] rounded-xl',
  md: 'w-[5.25rem] h-[7.5rem] sm:w-[6.25rem] sm:h-[8.85rem] rounded-xl',
  lg: 'w-[7.25rem] h-[10.25rem] sm:w-[8.75rem] sm:h-[12.25rem] rounded-2xl',
  'poker-sm': 'w-[3.45rem] h-[4.9rem] sm:w-[4.75rem] sm:h-[6.75rem] rounded-lg sm:rounded-xl',
  'poker-md': 'w-[3.85rem] h-[5.6rem] sm:w-[6rem] sm:h-[8.5rem] rounded-lg sm:rounded-xl',
};

function getSuitColor(suit: Suit, face: CardFaceId): string {
  if (face === 'four-color') {
    switch (suit) {
      case 'spades':
        return '#1E1B18';
      case 'hearts':
        return '#B9382C';
      case 'diamonds':
        return '#1E6E75';
      case 'clubs':
        return '#2E734E';
    }
  }
  return isRedSuit(suit) ? '#B9382C' : '#1E1B18';
}

function CardBackPattern({back}: {back: CardBackId}) {
  // Unique pattern ID per card instance prevents broken SVG fills when sibling cards flip/unmount
  const uid = useId().replace(/:/g, '');
  const htDotsId = `htDots-${uid}`;
  const clubWeaveId = `clubWeave-${uid}`;

  switch (back) {
    case 'sunburst-70s':
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <rect width="100" height="140" fill="#D95D39" />
          <g transform="translate(50 70)">
            {Array.from({length: 12}).map((_, idx) => (
              <polygon
                key={idx}
                points="0,0 -10,-85 10,-85"
                fill={idx % 2 === 0 ? '#E5A93B' : '#F6EFE2'}
                opacity={idx % 2 === 0 ? 0.95 : 0.25}
                transform={`rotate(${idx * 30})`}
              />
            ))}
          </g>
          <circle cx="50" cy="70" r="18" fill="#F6EFE2" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="50" cy="70" r="8" fill="#144B4F" />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#F6EFE2"
            strokeWidth="3.5"
          />
        </svg>
      );

    case 'mod-geo':
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <rect width="100" height="140" fill="#144B4F" />
          <path d="M10 42 A40 40 0 0 1 90 42" fill="none" stroke="#E5A93B" strokeWidth="10" />
          <path d="M22 42 A28 28 0 0 1 78 42" fill="none" stroke="#D95D39" strokeWidth="9" />
          <path d="M10 98 A40 40 0 0 0 90 98" fill="none" stroke="#E5A93B" strokeWidth="10" />
          <path d="M22 98 A28 28 0 0 0 78 98" fill="none" stroke="#D95D39" strokeWidth="9" />
          <rect x="20" y="59" width="60" height="22" rx="11" fill="#F6EFE2" stroke="#1E1B18" strokeWidth="3" />
          <circle cx="36" cy="70" r="5" fill="#D95D39" />
          <circle cx="50" cy="70" r="5" fill="#144B4F" />
          <circle cx="64" cy="70" r="5" fill="#E5A93B" />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#F6EFE2"
            strokeWidth="3"
          />
        </svg>
      );

    case 'halftone-groove':
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <defs>
            <pattern id={htDotsId} width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="2.6" fill="#F6EFE2" opacity="0.32" />
            </pattern>
          </defs>
          <rect width="100" height="140" fill="#B9382C" />
          <rect width="100" height="140" fill={`url(#${htDotsId})`} />
          <path
            d="M12 36 L50 18 L88 36 M12 64 L50 46 L88 64 M12 92 L50 74 L88 92 M12 120 L50 102 L88 120"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#F6EFE2"
            strokeWidth="3.5"
          />
        </svg>
      );

    case 'holiday-holly':
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <rect width="100" height="140" fill="#2A5E44" />
          <line x1="0" y1="35" x2="100" y2="35" stroke="#B9382C" strokeWidth="10" opacity="0.85" />
          <line x1="0" y1="105" x2="100" y2="105" stroke="#B9382C" strokeWidth="10" opacity="0.85" />
          <line x1="30" y1="0" x2="30" y2="140" stroke="#1E4431" strokeWidth="10" />
          <line x1="70" y1="0" x2="70" y2="140" stroke="#1E4431" strokeWidth="10" />
          <circle cx="50" cy="70" r="22" fill="#F6EFE2" stroke="#1E1B18" strokeWidth="3.5" />
          <circle cx="44" cy="72" r="5" fill="#B9382C" />
          <circle cx="56" cy="72" r="5" fill="#B9382C" />
          <circle cx="50" cy="63" r="5" fill="#B9382C" />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="3.5"
          />
        </svg>
      );

    case 'disco-diamond':
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <rect width="100" height="140" fill="#1E1B18" />
          <polygon points="50,14 86,70 50,126 14,70" fill="none" stroke="#E5A93B" strokeWidth="4" />
          <polygon points="50,28 74,70 50,112 26,70" fill="#D95D39" stroke="#F6EFE2" strokeWidth="3" />
          <polygon points="50,48 62,70 50,92 38,70" fill="#E5A93B" stroke="#1E1B18" strokeWidth="2.5" />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="3"
          />
        </svg>
      );

    case 'classic-weave':
    default:
      return (
        <svg viewBox="0 0 100 140" className="w-full h-full" aria-hidden="true">
          <defs>
            <pattern id={clubWeaveId} width="16" height="16" patternUnits="userSpaceOnUse">
              <path
                d="M0 8 L8 0 L16 8 L8 16 Z"
                fill="none"
                stroke="#F6EFE2"
                strokeWidth="1.8"
                opacity="0.38"
              />
            </pattern>
          </defs>
          <rect width="100" height="140" fill="#D95D39" />
          <rect x="8" y="8" width="84" height="124" rx="5" fill={`url(#${clubWeaveId})`} />
          <rect
            x="7"
            y="7"
            width="86"
            height="126"
            rx="6"
            fill="none"
            stroke="#F6EFE2"
            strokeWidth="3.5"
          />
          <rect
            x="29"
            y="48"
            width="42"
            height="44"
            rx="8"
            fill="#F6EFE2"
            stroke="#1E1B18"
            strokeWidth="3"
          />
          <circle cx="50" cy="70" r="10" fill="#144B4F" />
          <circle cx="50" cy="70" r="4" fill="#E5A93B" />
        </svg>
      );
  }
}

export const PlayingCardView: React.FC<PlayingCardViewProps> = ({
  card,
  faceDown = false,
  cardBack = 'classic-weave',
  cardFace = 'classic-lounge',
  size = 'md',
  selected = false,
  highlighted = false,
  dimmed = false,
  matched = false,
  badgeText,
  onClick,
  disabled = false,
  className = '',
  ariaLabel,
}) => {
  const isInteractive = Boolean(onClick) && !disabled;
  const isLargePrint = cardFace === 'large-print';
  const isBoldBlock = cardFace === 'bold-block';
  const isHeirloom = cardFace === 'vintage-serif';
  const isCompactSize = size === 'xs' || size === 'poker-sm';

  const cardBg = isHeirloom ? '#EFE4CE' : isLargePrint ? '#FAF5EA' : '#F6EFE2';
  const suitColor = card ? getSuitColor(card.suit, cardFace) : '#1E1B18';
  const rankText = card ? formatRank(card.rank) : '';
  const symbol = card ? suitSymbol(card.suit) : '';

  const rankFontClass = isBoldBlock
    ? 'font-[var(--font-display)]'
    : 'font-[var(--font-mono)] font-bold';

  const cornerSizeClass = (() => {
    if (size === 'xs' || size === 'poker-sm')
      return isLargePrint ? 'text-sm sm:text-base leading-none' : 'text-xs sm:text-sm leading-none';
    if (size === 'sm' || size === 'poker-md')
      return isLargePrint ? 'text-lg sm:text-2xl leading-none' : 'text-xs sm:text-base leading-none';
    if (size === 'md')
      return isLargePrint ? 'text-2xl sm:text-3xl leading-none' : 'text-base sm:text-lg leading-none';
    return isLargePrint ? 'text-3xl sm:text-4xl leading-none' : 'text-xl sm:text-2xl leading-none';
  })();

  const centerSizeClass = (() => {
    if (size === 'xs' || size === 'poker-sm') return isLargePrint ? 'text-xl sm:text-2xl' : 'text-lg sm:text-2xl';
    if (size === 'sm' || size === 'poker-md') return isLargePrint ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-3xl';
    if (size === 'md') return isLargePrint ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl';
    return isLargePrint ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl';
  })();

  const interactiveClasses = isInteractive
    ? 'cursor-pointer hover:-translate-y-1.5 active:translate-y-0.5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E5A93B]'
    : 'transition-transform duration-150';

  const stateClasses = [
    selected ? '-translate-y-2.5 ring-4 ring-[#E5A93B]' : '',
    highlighted ? 'ring-4 ring-[#E5A93B]' : '',
    matched ? 'ring-4 ring-[#3E8A63]' : '',
    dimmed ? 'opacity-55' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={disabled ? undefined : onClick}
      disabled={onClick ? disabled : undefined}
      aria-label={
        ariaLabel ??
        (faceDown
          ? 'Face-down card'
          : card
            ? `${rankText} of ${card.suit}`
            : 'Playing card')
      }
      style={{backgroundColor: faceDown ? '#F6EFE2' : cardBg}}
      className={`relative shrink-0 select-none overflow-hidden retro-card-shadow ${SIZE_CLASSES[size]} ${interactiveClasses} ${stateClasses} ${className}`}
    >
      {faceDown || !card ? (
        <div className="w-full h-full p-0.5 bg-[#F6EFE2]">
          <div className="w-full h-full rounded-[7px] overflow-hidden border border-[#1E1B18]">
            <CardBackPattern back={cardBack} />
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full flex flex-col justify-between p-1 sm:p-2">
          {isHeirloom && (
            <div
              className="pointer-events-none absolute inset-1.5 rounded-md border border-[#533221]/35"
              aria-hidden="true"
            />
          )}

          {/* Top-left rank & suit */}
          <div
            className="self-start flex flex-col items-center z-10"
            style={{color: suitColor}}
          >
            <span className={`${rankFontClass} ${cornerSizeClass} tracking-tighter`}>
              {rankText}
            </span>
            <span
              className={
                isCompactSize
                  ? 'text-[10px] sm:text-xs leading-none mt-0.5'
                  : size === 'lg'
                    ? 'text-lg sm:text-xl leading-none mt-0.5'
                    : 'text-[11px] sm:text-sm leading-none mt-0.5'
              }
            >
              {symbol}
            </span>
          </div>

          {/* Center dominant emblem — super crisp & uncluttered */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
            style={{color: suitColor}}
          >
            {isLargePrint ? (
              <div className="flex flex-col items-center">
                <span className={`${rankFontClass} ${centerSizeClass} leading-none`}>
                  {rankText}
                </span>
                <span
                  className={
                    isCompactSize
                      ? 'text-sm leading-none'
                      : size === 'lg'
                        ? 'text-3xl leading-none mt-0.5'
                        : 'text-lg sm:text-2xl leading-none'
                  }
                >
                  {symbol}
                </span>
              </div>
            ) : (
              <span className={`${centerSizeClass} leading-none`}>{symbol}</span>
            )}
          </div>

          {/* Bottom-right mirrored corner (self-end keeps it cleanly on the RIGHT side after 180deg rotation!) */}
          {!isCompactSize && !isLargePrint && !badgeText && (
            <div
              className="self-end flex flex-col items-center rotate-180 z-10"
              style={{color: suitColor}}
            >
              <span className={`${rankFontClass} ${cornerSizeClass} tracking-tighter`}>
                {rankText}
              </span>
              <span
                className={
                  size === 'lg'
                    ? 'text-lg sm:text-xl leading-none mt-0.5'
                    : 'text-[11px] sm:text-sm leading-none mt-0.5'
                }
              >
                {symbol}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Optional bottom status strip (e.g., HELD in Lucky Draw Poker) */}
      {badgeText && (
        <div className="absolute bottom-0 inset-x-0 bg-[#E5A93B] text-[#1E1B18] border-t-2 border-[#1E1B18] py-0.5 text-center font-[var(--font-display)] text-[9px] sm:text-xs tracking-wide z-20">
          {badgeText}
        </div>
      )}
    </Tag>
  );
};
