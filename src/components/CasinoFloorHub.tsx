import React, {useEffect, useState} from 'react';
import {
  Check,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import lobbyBgArt from '../assets/images/retro_lounge_lobby_bg_1795799688753.jpg';
import {getProfileAvatar} from '../data/avatars';
import {
  GAME_TABLES,
  HouseRankInfo,
} from '../data/catalog';
import {ChipToast, ClubState, CosmeticCategory, PlayerProfile, ScreenId} from '../types/club';
import {soundEngine} from '../utils/sound';
import {PWAInstallButton} from './PWAInstallButton';
import {ProfileModal} from './ProfileModal';

interface CasinoFloorHubProps {
  state: ClubState;
  houseRank: HouseRankInfo;
  toasts: ChipToast[];
  canClaimDailyLogin: boolean;
  dailyLoginReward: number;
  dailyChallengeReady: boolean;
  onClaimDailyLogin: () => void;
  onClaimDailyChallenge: () => void;
  onSelectScreen: (screen: ScreenId, shopTab?: CosmeticCategory) => void;
  onToggleMute: () => void;
  onReplaySplash: () => void;
  onUpdateProfile: (updates: Partial<PlayerProfile>) => void;
}

function getMidnightCountdown(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const CasinoFloorHub: React.FC<CasinoFloorHubProps> = ({
  state,
  houseRank,
  toasts,
  canClaimDailyLogin,
  dailyLoginReward,
  dailyChallengeReady,
  onClaimDailyLogin,
  onClaimDailyChallenge,
  onSelectScreen,
  onToggleMute,
  onReplaySplash,
  onUpdateProfile,
}) => {
  const [countdown, setCountdown] = useState(getMidnightCountdown);
  const [activeModal, setActiveModal] = useState<
    null | 'daily' | 'profile' | 'leaderboard' | 'settings'
  >(null);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getMidnightCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const playedCount = Math.min(2, state.daily.gamesPlayedToday.length);
  const selectedAvatar = getProfileAvatar(state.profile.avatarId);

  const handlePlayNow = () => {
    soundEngine.playClick();
    const nextUnplayed = GAME_TABLES.find(
      (t) => !state.daily.gamesPlayedToday.includes(t.id)
    );
    onSelectScreen(nextUnplayed ? nextUnplayed.id : 'hilo');
  };

  const leaderboardEntries = [
    {name: 'Mabel "Two-Pair" Chen', rank: 'Lounge Legend', chips: 2450, isYou: false},
    {name: 'Slick Eddie Morales', rank: 'Floor Boss', chips: 1680, isYou: false},
    {name: 'Dotty Vance', rank: 'Velvet VIP', chips: 940, isYou: false},
    {name: 'Louie from 4th St.', rank: 'Regular II', chips: 420, isYou: false},
    {name: 'Sunny Kowalski', rank: 'Regular I', chips: 190, isYou: false},
    {
      name: `${state.profile.name} (You)`,
      rank: houseRank.title,
      chips: state.chips,
      isYou: true,
    },
  ].sort((a, b) => b.chips - a.chips);

  return (
    /* Locked 100dvh viewport — ZERO scrolling in the Lobby on any device */
    <div
      className="relative h-[100dvh] w-full overflow-hidden flex items-center justify-center select-none"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 50% 42%, #17443F 0%, #0A2525 60%, #051415 100%)',
      }}
    >
      {/* 9:16 Portrait Lobby Stage — fits 100% inside viewport with zero scrollbars */}
      <div
        className="relative overflow-hidden bg-[#0A2C2A] shadow-[0_0_70px_rgba(0,0,0,0.78)] sm:border-x-[2px] sm:border-[#E8BE63]/30"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          containerType: 'inline-size',
        }}
      >
        {/* Brand-New Clean 1970s Retro Lounge Background (zero baked-in UI or tables) */}
        <img
          src={lobbyBgArt}
          alt="Retro Card Club vintage lounge interior"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Measured Top & Bottom Atmospheric Scrims for Organic Blending & Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[15%] bg-gradient-to-b from-[#090604]/55 via-[#090604]/18 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-[#031210]/92 via-[#061F1C]/58 to-transparent"
        />

        {/* Floating Chip Payout Toasts */}
        <div
          style={{top: '9.5%'}}
          className="pointer-events-none absolute inset-x-0 flex flex-col items-center gap-1 z-40"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`animate-chip-float rounded-xl border border-[#FBE094]/80 shadow-[0_4px_12px_rgba(0,0,0,0.5)] px-3 py-1 font-[var(--font-mono)] font-bold text-xs whitespace-nowrap ${
                toast.amount >= 0
                  ? 'bg-[#2C7453]/95 text-[#F6EFE2]'
                  : 'bg-[#A63126]/95 text-[#F6EFE2]'
              }`}
            >
              {toast.amount >= 0 ? `+${toast.amount}` : toast.amount} · {toast.label}
            </div>
          ))}
        </div>

        {/* ============================================================
            UNIFIED FLEX-COLUMN LOBBY LAYOUT (All Elements Harmonized)
           ============================================================ */}
        <div className="relative z-10 h-full w-full flex flex-col justify-between px-[3.6%] pt-[2.8%] pb-[2.2%]">
          {/* ZONE 1: BLENDED SMOKED-EMERALD & BRASS TOP HUD */}
          <header className="shrink-0 flex items-center gap-[2.4%]">
            {/* Unified Player & Chip Bar */}
            <div className="flex-1 min-w-0 lounge-hud-bar rounded-full flex items-center gap-[2.6%] pl-[1.5%] pr-[2.2%] py-[1.4%]">
              {/* Avatar Portrait Button */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveModal('profile');
                }}
                style={{width: '11.8cqw', height: '11.8cqw'}}
                className="shrink-0 rounded-full overflow-hidden border-[2px] border-[#F4C869] bg-[#163D3B] shadow-[0_2px_8px_rgba(0,0,0,0.55)] cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                aria-label="Open Player Profile, Avatars, and Statistics"
                title={`${state.profile.name} — Open Profile`}
              >
                <img
                  src={selectedAvatar.src}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className={selectedAvatar.imageClass}
                />
              </button>

              {/* House Level & Golden XP Track */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveModal('profile');
                }}
                className="flex-1 min-w-0 flex flex-col items-start justify-center gap-[1cqw] bg-transparent border-0 p-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] rounded-md"
                aria-label={`House Level ${houseRank.level} — Open Profile and Statistics`}
                title="View Profile, House Rank & Statistics"
              >
                <span
                  style={{fontSize: 'clamp(11px, 3.6cqw, 16px)'}}
                  className="font-[var(--font-sans)] font-extrabold text-[#F8EFE0] leading-none tracking-tight whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]"
                >
                  Lv. {houseRank.level}
                </span>
                <div
                  style={{height: '1.9cqw'}}
                  className="w-full rounded-full bg-[#041414]/85 border border-[#E8BE63]/75 p-[1px] overflow-hidden"
                >
                  <div
                    style={{width: `${Math.max(14, houseRank.progressPct)}%`}}
                    className="h-full rounded-full bg-gradient-to-r from-[#D98A1A] via-[#F2B738] to-[#FCE08B] transition-all duration-300"
                  />
                </div>
              </button>

              {/* Fine Antique Brass Hairline Divider */}
              <div
                aria-hidden="true"
                className="w-[1px] self-stretch my-[1.2cqw] bg-gradient-to-b from-transparent via-[#E8BE63]/60 to-transparent shrink-0"
              />

              {/* Chip Stack Counter + Add Button */}
              <div className="flex items-center gap-[1.6cqw] shrink-0">
                {/* Vintage Clay Poker Chip Emblem */}
                <svg
                  viewBox="0 0 36 36"
                  style={{width: '7.4cqw', height: '7.4cqw'}}
                  className="shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="18" r="16" fill="#C43B26" stroke="#1E140D" strokeWidth="2.2" />
                  <circle
                    cx="18"
                    cy="18"
                    r="13.5"
                    fill="none"
                    stroke="#F6EAD2"
                    strokeWidth="3.2"
                    strokeDasharray="4.5 4.9"
                  />
                  <circle cx="18" cy="18" r="9.5" fill="#B22F1C" stroke="#F4C869" strokeWidth="1.4" />
                  <path
                    d="M18 11.8 L19.8 15.8 L24 16.3 L20.8 19.1 L21.7 23.2 L18 21.1 L14.3 23.2 L15.2 19.1 L12 16.3 L16.2 15.8 Z"
                    fill="#FCE08B"
                  />
                </svg>

                {/* Recessed Chip Balance */}
                <div className="rounded-full bg-[#041414]/70 border border-[#E8BE63]/35 px-[2.4cqw] py-[1.1cqw] flex items-center justify-center">
                  <span
                    style={{fontSize: 'clamp(11px, 3.85cqw, 17px)'}}
                    className="font-[var(--font-sans)] font-extrabold text-[#F8EFE0] tabular-nums leading-none tracking-tight whitespace-nowrap"
                  >
                    {state.chips.toLocaleString()}
                  </span>
                </div>

                {/* Warm Antique-Gold '+' Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveModal('daily');
                  }}
                  style={{width: '7.2cqw', height: '7.2cqw'}}
                  className="shrink-0 rounded-[9px] bg-gradient-to-b from-[#FDE28A] via-[#F2B538] to-[#CB7F15] border-[1.5px] border-[#26160A] shadow-[0_2px_0_rgba(18,10,4,0.85),inset_0_1px_0_rgba(255,250,232,0.65)] flex items-center justify-center cursor-pointer transition-transform duration-150 hover:brightness-105 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                  aria-label="Daily Chips and Rewards"
                  title="Daily Bonus & Rewards"
                >
                  <svg viewBox="0 0 20 20" className="w-[62%] h-[62%]" aria-hidden="true">
                    <path
                      d="M10 4 V16 M4 10 H16"
                      stroke="#23140A"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Matching Smoked-Emerald Brass Settings Button */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveModal('settings');
              }}
              style={{width: '12.6cqw', height: '12.6cqw'}}
              className="shrink-0 rounded-full lounge-hud-bar flex items-center justify-center cursor-pointer transition-transform duration-150 hover:border-[#FCE08B] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
              aria-label="Club Settings"
              title="Settings & Audio"
            >
              <svg
                viewBox="0 0 36 36"
                className="w-[58%] h-[58%] drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.65)]"
                aria-hidden="true"
              >
                <path
                  d="M15.4 3.5 H20.6 L21.4 7.4 C22.5 7.8 23.5 8.3 24.4 9 L28.1 7.6 L30.7 12.1 L27.7 14.7 C27.9 15.8 27.9 17 27.7 18.1 L30.7 20.7 L28.1 25.2 L24.4 23.8 C23.5 24.5 22.5 25 21.4 25.4 L20.6 29.3 H15.4 L14.6 25.4 C13.5 25 12.5 24.5 11.6 23.8 L7.9 25.2 L5.3 20.7 L8.3 18.1 C8.1 17 8.1 15.8 8.3 14.7 L5.3 12.1 L7.9 7.6 L11.6 9 C12.5 8.3 13.5 7.8 14.6 7.4 Z"
                  fill="url(#hudGearGold)"
                  stroke="#20140A"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  transform="translate(0, 1.6)"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="4.7"
                  fill="#0B2E2F"
                  stroke="#20140A"
                  strokeWidth="1.8"
                />
                <defs>
                  <linearGradient id="hudGearGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FDE59B" />
                    <stop offset="55%" stopColor="#EBB444" />
                    <stop offset="100%" stopColor="#C4821D" />
                  </linearGradient>
                </defs>
              </svg>
            </button>
          </header>

          {/* ZONE 2: COMPACT ORIGINAL ILLUSTRATED RETRO CARD CLUB MARQUEE */}
          <div className="shrink-0 relative flex items-center justify-center my-[0.6%]">
            {/* Warm ambient pendant/bulb halo so the marquee lights up the lounge behind it */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[14%] -inset-y-[12%]"
              style={{
                background:
                  'radial-gradient(ellipse 68% 64% at 50% 54%, rgba(244, 174, 68, 0.34) 0%, rgba(212, 118, 36, 0.12) 48%, rgba(0, 0, 0, 0) 74%)',
              }}
            />
            <img
              src="/assets/retro-marquee-cutout.png"
              alt="Retro Card Club — Play, Win, Collect"
              referrerPolicy="no-referrer"
              draggable={false}
              style={{width: '49%'}}
              className="relative z-10 h-auto pointer-events-none select-none drop-shadow-[0_10px_18px_rgba(6,4,2,0.62)]"
            />
          </div>

          {/* ZONE 3: 2x2 MOCK-STYLE VINTAGE PARCHMENT & PLAYING-CARD GAME BUTTONS */}
          <div className="flex-1 min-h-0 flex flex-col justify-center py-[1.6%]">
            <div className="grid grid-cols-2 grid-rows-2 gap-x-[3.2%] gap-y-[3.2cqw] w-full">
              {/* Game 1: Higher or Lower Streak */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectScreen('hilo');
                }}
                style={{height: '18.8cqw'}}
                className="group lounge-mock-game-btn relative w-full rounded-[4.2cqw] p-[0.95cqw] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                aria-label="Play Higher or Lower Streak"
              >
                <div className="lounge-mock-game-inner w-full h-full rounded-[3.3cqw] px-[2.4cqw] flex items-center gap-[2.1cqw]">
                  {/* Left Paired Cards: A♠ + 7♥ */}
                  <svg
                    viewBox="0 0 88 66"
                    className="w-[37%] h-auto shrink-0 overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(32,18,6,0.38)] transition-transform duration-150 group-hover:scale-[1.04]"
                    aria-hidden="true"
                  >
                    <g transform="translate(3, 7) rotate(-11)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="6.5" y="18" fontSize="15.5" fontWeight="900" fill="#1C130C" fontFamily="Georgia, serif">A</text>
                      <text x="20" y="42" fontSize="22" textAnchor="middle" fill="#1C130C">♠</text>
                    </g>
                    <g transform="translate(42, 4) rotate(10)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="7.5" y="18" fontSize="15.5" fontWeight="900" fill="#B93224" fontFamily="Georgia, serif">7</text>
                      <text x="20" y="41" fontSize="21" textAnchor="middle" fill="#B93224">♥</text>
                    </g>
                  </svg>

                  {/* Thin Vintage Vertical Divider */}
                  <div
                    aria-hidden="true"
                    className="w-[1.5px] h-[64%] shrink-0 rounded-full bg-gradient-to-b from-[#B86E29]/30 via-[#9C571E]/75 to-[#B86E29]/30"
                  />

                  {/* Right Bold Game Title */}
                  <div className="flex-1 min-w-0 flex items-center justify-center text-center">
                    <span
                      style={{fontSize: 'clamp(11px, 3.65cqw, 16.5px)'}}
                      className="font-[var(--font-vintage)] font-black text-[#1B120B] leading-[1.12] tracking-tight"
                    >
                      Higher or
                      <br />
                      Lower Streak
                    </span>
                  </div>
                </div>
              </button>

              {/* Game 2: Speed Match */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectScreen('speed');
                }}
                style={{height: '18.8cqw'}}
                className="group lounge-mock-game-btn relative w-full rounded-[4.2cqw] p-[0.95cqw] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                aria-label="Play Speed Match"
              >
                <div className="lounge-mock-game-inner w-full h-full rounded-[3.3cqw] px-[2.4cqw] flex items-center gap-[2.1cqw]">
                  {/* Left Paired Cards: Two Red/Gold Diamond Card Backs */}
                  <svg
                    viewBox="0 0 88 66"
                    className="w-[37%] h-auto shrink-0 overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(32,18,6,0.38)] transition-transform duration-150 group-hover:scale-[1.04]"
                    aria-hidden="true"
                  >
                    <g transform="translate(3, 7) rotate(-11)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <rect x="4.5" y="4.5" width="31" height="45" rx="3" fill="#C43521" stroke="#1E140B" strokeWidth="1.5" />
                      <path
                        d="M14 14 L20 8 L26 14 L20 20 Z M14 27 L20 21 L26 27 L20 33 Z M14 40 L20 34 L26 40 L20 46 Z"
                        fill="#F4BC41"
                      />
                    </g>
                    <g transform="translate(42, 4) rotate(10)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <rect x="4.5" y="4.5" width="31" height="45" rx="3" fill="#C43521" stroke="#1E140B" strokeWidth="1.5" />
                      <path
                        d="M14 14 L20 8 L26 14 L20 20 Z M14 27 L20 21 L26 27 L20 33 Z M14 40 L20 34 L26 40 L20 46 Z"
                        fill="#F4BC41"
                      />
                    </g>
                  </svg>

                  {/* Thin Vintage Vertical Divider */}
                  <div
                    aria-hidden="true"
                    className="w-[1.5px] h-[64%] shrink-0 rounded-full bg-gradient-to-b from-[#B86E29]/30 via-[#9C571E]/75 to-[#B86E29]/30"
                  />

                  {/* Right Bold Game Title */}
                  <div className="flex-1 min-w-0 flex items-center justify-center text-center">
                    <span
                      style={{fontSize: 'clamp(12px, 4.15cqw, 18.5px)'}}
                      className="font-[var(--font-vintage)] font-black text-[#1B120B] leading-[1.12] tracking-tight"
                    >
                      Speed
                      <br />
                      Match
                    </span>
                  </div>
                </div>
              </button>

              {/* Game 3: Pair Peek */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectScreen('peek');
                }}
                style={{height: '18.8cqw'}}
                className="group lounge-mock-game-btn relative w-full rounded-[4.2cqw] p-[0.95cqw] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                aria-label="Play Pair Peek"
              >
                <div className="lounge-mock-game-inner w-full h-full rounded-[3.3cqw] px-[2.4cqw] flex items-center gap-[2.1cqw]">
                  {/* Left Paired Cards: 8♣ + 8♦ */}
                  <svg
                    viewBox="0 0 88 66"
                    className="w-[37%] h-auto shrink-0 overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(32,18,6,0.38)] transition-transform duration-150 group-hover:scale-[1.04]"
                    aria-hidden="true"
                  >
                    <g transform="translate(3, 7) rotate(-11)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="7.5" y="18" fontSize="15.5" fontWeight="900" fill="#1C130C" fontFamily="Georgia, serif">8</text>
                      <text x="20" y="42" fontSize="22" textAnchor="middle" fill="#1C130C">♣</text>
                    </g>
                    <g transform="translate(42, 4) rotate(10)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="7.5" y="18" fontSize="15.5" fontWeight="900" fill="#B93224" fontFamily="Georgia, serif">8</text>
                      <text x="20" y="41" fontSize="21" textAnchor="middle" fill="#B93224">♦</text>
                    </g>
                  </svg>

                  {/* Thin Vintage Vertical Divider */}
                  <div
                    aria-hidden="true"
                    className="w-[1.5px] h-[64%] shrink-0 rounded-full bg-gradient-to-b from-[#B86E29]/30 via-[#9C571E]/75 to-[#B86E29]/30"
                  />

                  {/* Right Bold Game Title */}
                  <div className="flex-1 min-w-0 flex items-center justify-center text-center">
                    <span
                      style={{fontSize: 'clamp(12px, 4.15cqw, 18.5px)'}}
                      className="font-[var(--font-vintage)] font-black text-[#1B120B] leading-none tracking-tight whitespace-nowrap"
                    >
                      Pair Peek
                    </span>
                  </div>
                </div>
              </button>

              {/* Game 4: Lucky Draw Poker (with Golden Corner Crown) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectScreen('poker');
                }}
                style={{height: '18.8cqw'}}
                className="group lounge-mock-game-btn relative w-full rounded-[4.2cqw] p-[0.95cqw] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
                aria-label="Play Lucky Draw Poker"
              >
                {/* Signature Tilted Golden Crown Perched on Top-Right Corner */}
                <svg
                  viewBox="0 0 46 34"
                  style={{width: '9.4cqw', top: '-3.1cqw', right: '0.8cqw'}}
                  className="pointer-events-none absolute z-30 h-auto rotate-[11deg] drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)] transition-transform duration-150 group-hover:rotate-[15deg] group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <path
                    d="M7 29 L4 11 L15 18 L23 6 L31 18 L42 11 L39 29 Z"
                    fill="url(#pokerCrownGold)"
                    stroke="#1D130B"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <circle cx="4" cy="10" r="2.6" fill="#FCE38A" stroke="#1D130B" strokeWidth="1.6" />
                  <circle cx="23" cy="5.5" r="2.8" fill="#FCE38A" stroke="#1D130B" strokeWidth="1.6" />
                  <circle cx="42" cy="10" r="2.6" fill="#FCE38A" stroke="#1D130B" strokeWidth="1.6" />
                  <rect x="7" y="25.5" width="32" height="3.5" rx="1.2" fill="#D78A1F" stroke="#1D130B" strokeWidth="1.4" />
                  <defs>
                    <linearGradient id="pokerCrownGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFF0A8" />
                      <stop offset="55%" stopColor="#F5BD3B" />
                      <stop offset="100%" stopColor="#D1841A" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="lounge-mock-game-inner w-full h-full rounded-[3.3cqw] px-[2.4cqw] flex items-center gap-[2.1cqw]">
                  {/* Left Paired Cards: 10♠ + J♥ */}
                  <svg
                    viewBox="0 0 88 66"
                    className="w-[37%] h-auto shrink-0 overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(32,18,6,0.38)] transition-transform duration-150 group-hover:scale-[1.04]"
                    aria-hidden="true"
                  >
                    <g transform="translate(3, 7) rotate(-11)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="4.5" y="17.5" fontSize="13.5" fontWeight="900" fill="#1C130C" fontFamily="Georgia, serif">10</text>
                      <text x="20" y="42" fontSize="22" textAnchor="middle" fill="#1C130C">♠</text>
                    </g>
                    <g transform="translate(42, 4) rotate(10)">
                      <rect x="0" y="0" width="40" height="54" rx="5.5" fill="#FDF3DC" stroke="#1E140B" strokeWidth="2.5" />
                      <text x="8" y="18" fontSize="15.5" fontWeight="900" fill="#B93224" fontFamily="Georgia, serif">J</text>
                      <text x="20" y="41" fontSize="21" textAnchor="middle" fill="#B93224">♥</text>
                    </g>
                  </svg>

                  {/* Thin Vintage Vertical Divider */}
                  <div
                    aria-hidden="true"
                    className="w-[1.5px] h-[64%] shrink-0 rounded-full bg-gradient-to-b from-[#B86E29]/30 via-[#9C571E]/75 to-[#B86E29]/30"
                  />

                  {/* Right Bold Game Title */}
                  <div className="flex-1 min-w-0 flex items-center justify-center text-center">
                    <span
                      style={{fontSize: 'clamp(11px, 3.65cqw, 16.5px)'}}
                      className="font-[var(--font-vintage)] font-black text-[#1B120B] leading-[1.12] tracking-tight"
                    >
                      Lucky Draw
                      <br />
                      Poker
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ZONE 4: HARMONIZED DAILY BONUS & DAILY CHALLENGE CARDS */}
          <div className="shrink-0 grid grid-cols-2 gap-[2.8%] pt-[1.2%]">
            {/* Daily Bonus */}
            <button
              type="button"
              onClick={() => {
                if (canClaimDailyLogin) {
                  onClaimDailyLogin();
                } else {
                  soundEngine.playClick();
                  setActiveModal('daily');
                }
              }}
              className={`lounge-daily-card rounded-[16px] px-[3.2%] py-[2.8%] flex items-center gap-[3.2%] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] ${
                canClaimDailyLogin ? 'ring-1 ring-[#7DF0A7]/70' : ''
              }`}
              aria-label="Daily Bonus — Claim daily login chips"
            >
              {/* Vintage Wrapped Gift Box SVG */}
              <svg
                viewBox="0 0 46 46"
                style={{width: '10.8cqw', height: '10.8cqw'}}
                className="shrink-0 drop-shadow-[0_3px_5px_rgba(0,0,0,0.55)]"
                aria-hidden="true"
              >
                <path
                  d="M23 14 C17 6 10 9 13 14 C15 16 19 16 23 15 C27 16 31 16 33 14 C36 9 29 6 23 14 Z"
                  fill="#F7C752"
                  stroke="#20140A"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <rect x="6" y="14" width="34" height="8" rx="2.5" fill="#D94526" stroke="#20140A" strokeWidth="2.2" />
                <rect x="8.5" y="22" width="29" height="19" rx="3" fill="#B9331C" stroke="#20140A" strokeWidth="2.2" />
                <rect x="19.5" y="14" width="7" height="27" fill="#F5BC3E" stroke="#20140A" strokeWidth="1.8" />
              </svg>

              <div className="min-w-0 flex flex-col justify-center">
                <span
                  style={{fontSize: 'clamp(10px, 3.05cqw, 14px)'}}
                  className="font-[var(--font-sans)] font-bold text-[#F6EFE2] leading-[1.18] truncate"
                >
                  Daily Bonus
                </span>
                <span
                  style={{fontSize: 'clamp(10.5px, 3.35cqw, 15px)'}}
                  className="font-[var(--font-sans)] font-extrabold text-[#F5C249] leading-[1.2] truncate"
                >
                  +{dailyLoginReward} Chips
                </span>
                <span
                  style={{fontSize: 'clamp(9.5px, 2.95cqw, 13.5px)'}}
                  className={`font-[var(--font-mono)] font-bold tabular-nums leading-[1.2] truncate ${
                    canClaimDailyLogin ? 'text-[#7DF0A7]' : 'text-[#F5C249]/90'
                  }`}
                >
                  {canClaimDailyLogin ? 'Tap to Claim!' : countdown}
                </span>
              </div>
            </button>

            {/* Daily Challenge */}
            <button
              type="button"
              onClick={() => {
                if (dailyChallengeReady) {
                  onClaimDailyChallenge();
                } else {
                  soundEngine.playClick();
                  setActiveModal('daily');
                }
              }}
              className={`lounge-daily-card rounded-[16px] px-[3.2%] py-[2.8%] flex items-center gap-[2.8%] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] ${
                dailyChallengeReady ? 'ring-1 ring-[#7DF0A7]/70' : ''
              }`}
              aria-label="Daily Challenge — Play 2 games for +60 chips"
            >
              {/* Vintage Gold-Rimmed Star Shield SVG */}
              <svg
                viewBox="0 0 44 46"
                style={{width: '10cqw', height: '10.4cqw'}}
                className="shrink-0 drop-shadow-[0_3px_5px_rgba(0,0,0,0.55)]"
                aria-hidden="true"
              >
                <path
                  d="M22 3 L38 9 V22 C38 32 31 39 22 43 C13 39 6 32 6 22 V9 Z"
                  fill="#F5C047"
                  stroke="#20140A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 7 L34 11.5 V21.8 C34 29.6 28.8 35.4 22 38.6 C15.2 35.4 10 29.6 10 21.8 V11.5 Z"
                  fill="#9E2538"
                  stroke="#20140A"
                  strokeWidth="1.6"
                />
                <path
                  d="M22 14 L24.5 19.3 L30.3 20 L26 24 L27.1 29.7 L22 26.8 L16.9 29.7 L18 24 L13.7 20 L19.5 19.3 Z"
                  fill="#FCE08B"
                  stroke="#20140A"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <span
                  style={{fontSize: 'clamp(9.5px, 2.95cqw, 13.5px)'}}
                  className="font-[var(--font-sans)] font-bold text-[#F6EFE2] leading-[1.18] truncate"
                >
                  Daily Challenge
                </span>
                <span
                  style={{fontSize: 'clamp(9.5px, 2.95cqw, 13.5px)'}}
                  className="font-[var(--font-sans)] font-semibold text-[#EFE4CE]/88 leading-[1.2] truncate"
                >
                  Play 2 Games
                </span>
                <span
                  style={{fontSize: 'clamp(9.5px, 3.05cqw, 14px)'}}
                  className={`font-[var(--font-mono)] font-bold tabular-nums leading-[1.2] truncate ${
                    dailyChallengeReady || state.daily.challengeClaimed
                      ? 'text-[#7DF0A7]'
                      : 'text-[#F5C249]'
                  }`}
                >
                  {state.daily.challengeClaimed
                    ? '✓ Claimed'
                    : dailyChallengeReady
                      ? 'Claim +60!'
                      : `${playedCount} / 2`}
                </span>
              </div>

              <ChevronRight
                style={{width: '4.4cqw', height: '4.4cqw'}}
                className="shrink-0 text-[#F5C249]/90"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* ZONE 5: BORDERLESS BOTTOM 3 NAVIGATION BUTTONS (Icon & Label Only) */}
          <nav
            aria-label="Club Navigation"
            className="shrink-0 grid grid-cols-3 items-center pt-[2.8%]"
          >
            {/* Your Table */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectScreen('shop', 'tableFelt');
              }}
              className="group w-full bg-transparent border-0 py-[1.6%] flex flex-col items-center justify-center gap-[1.2cqw] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] rounded-xl"
              aria-label="Your Table — Customize Felt and Style"
            >
              <svg
                viewBox="0 0 48 34"
                style={{width: '9.4cqw'}}
                className="h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105"
                aria-hidden="true"
              >
                <path
                  d="M6 12 V29 M6 21 H14 V29"
                  fill="none"
                  stroke="#F4C452"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M42 12 V29 M42 21 H34 V29"
                  fill="none"
                  stroke="#F4C452"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <ellipse cx="24" cy="14" rx="13" ry="4.2" fill="#FDE292" stroke="#1E140B" strokeWidth="1.8" />
                <line x1="24" y1="18" x2="24" y2="29" stroke="#F4C452" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="17" y1="29" x2="31" y2="29" stroke="#F4C452" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
              <span
                style={{
                  fontSize: 'clamp(10px, 3.15cqw, 14px)',
                  textShadow: '0 1.5px 3px rgba(0, 0, 0, 0.85)',
                }}
                className="font-[var(--font-sans)] font-bold text-[#F7EEDB] leading-none tracking-tight whitespace-nowrap group-hover:text-[#FCE08B] transition-colors"
              >
                Your Table
              </span>
            </button>

            {/* Leaderboard */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveModal('leaderboard');
              }}
              className="group w-full bg-transparent border-0 py-[1.6%] flex flex-col items-center justify-center gap-[1.2cqw] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] rounded-xl"
              aria-label="Club Leaderboard"
            >
              <svg
                viewBox="0 0 42 36"
                style={{width: '8.2cqw'}}
                className="h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105"
                aria-hidden="true"
              >
                <path
                  d="M11 8 H6 C6 15 9 18 13 18 M31 8 H36 C36 15 33 18 29 18"
                  fill="none"
                  stroke="#F4C452"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M11 5 H31 V14 C31 20 27 24 21 24 C15 24 11 20 11 14 Z"
                  fill="#FDE292"
                  stroke="#1E140B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <rect x="18.5" y="23" width="5" height="6" fill="#E5A93B" stroke="#1E140B" strokeWidth="1.6" />
                <rect x="12" y="28.5" width="18" height="4.5" rx="1.8" fill="#F4C452" stroke="#1E140B" strokeWidth="1.8" />
              </svg>
              <span
                style={{
                  fontSize: 'clamp(10px, 3.15cqw, 14px)',
                  textShadow: '0 1.5px 3px rgba(0, 0, 0, 0.85)',
                }}
                className="font-[var(--font-sans)] font-bold text-[#F7EEDB] leading-none tracking-tight whitespace-nowrap group-hover:text-[#FCE08B] transition-colors"
              >
                Leaderboard
              </span>
            </button>

            {/* Shop */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectScreen('shop', 'cardBack');
              }}
              className="group w-full bg-transparent border-0 py-[1.6%] flex flex-col items-center justify-center gap-[1.2cqw] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] rounded-xl"
              aria-label="Shop — Card Backs, Faces, and Chip Skins"
            >
              <svg
                viewBox="0 0 40 36"
                style={{width: '7.8cqw'}}
                className="h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105"
                aria-hidden="true"
              >
                <path
                  d="M13 12 V8.5 C13 4.8 16 2.5 20 2.5 C24 2.5 27 4.8 27 8.5 V12"
                  fill="none"
                  stroke="#FDE292"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M8 11 H32 L34.5 32.5 H5.5 Z"
                  fill="#F4C452"
                  stroke="#1E140B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <line x1="12" y1="16" x2="28" y2="16" stroke="#FFF0BD" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span
                style={{
                  fontSize: 'clamp(10px, 3.15cqw, 14px)',
                  textShadow: '0 1.5px 3px rgba(0, 0, 0, 0.85)',
                }}
                className="font-[var(--font-sans)] font-bold text-[#F7EEDB] leading-none tracking-tight whitespace-nowrap group-hover:text-[#FCE08B] transition-colors"
              >
                Shop
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* ============================================================
          MODALS (Daily Rewards, House Rank, Leaderboard, Settings)
         ============================================================ */}
      {activeModal === 'daily' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl retro-lounge-panel p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#EAB64D]/45">
              <h2 className="font-[var(--font-vintage)] font-black text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
                Daily Club Rewards
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg retro-lounge-close"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl retro-lounge-subcard p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#F6EFE2]">Daily Login Bonus</span>
                <span className="font-[var(--font-mono)] text-xs font-bold text-[#F5B93A]">
                  +{dailyLoginReward} Chips
                </span>
              </div>
              {canClaimDailyLogin ? (
                <button
                  type="button"
                  onClick={onClaimDailyLogin}
                  className="w-full retro-btn-sm bg-[#D95D39] text-[#F6EFE2] rounded-xl py-2 font-[var(--font-display)] text-xs"
                >
                  Claim +{dailyLoginReward} Chips Now
                </button>
              ) : (
                <div className="text-xs font-[var(--font-mono)] font-bold text-[#7DF0A7] flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Claimed! Next bonus in {countdown}</span>
                </div>
              )}
            </div>

            <div className="rounded-xl retro-lounge-subcard p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#F6EFE2]">Daily Table Challenge</span>
                <span className="font-[var(--font-mono)] text-xs font-bold text-[#F5B93A]">
                  {playedCount} / 2 Games
                </span>
              </div>
              <p className="text-xs text-[#F6EFE2]/80">
                Complete a round at any two different card tables today for +60 chips.
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-[var(--font-mono)] font-bold">
                {GAME_TABLES.map((t) => {
                  const done = state.daily.gamesPlayedToday.includes(t.id);
                  return (
                    <span
                      key={t.id}
                      className={done ? 'text-[#7DF0A7]' : 'text-[#F6EFE2]/45'}
                    >
                      {done ? `✓ ${t.shortTitle}` : `○ ${t.shortTitle}`}
                    </span>
                  );
                })}
              </div>
              {state.daily.challengeClaimed ? (
                <div className="text-xs font-[var(--font-mono)] font-bold text-[#7DF0A7] flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>+60 Challenge Bonus Claimed Today</span>
                </div>
              ) : dailyChallengeReady ? (
                <button
                  type="button"
                  onClick={onClaimDailyChallenge}
                  className="w-full retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl py-2 font-[var(--font-display)] text-xs"
                >
                  Claim +60 Chips
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    handlePlayNow();
                  }}
                  className="w-full retro-btn-sm bg-[#D95D39] text-[#F6EFE2] rounded-xl py-2 font-[var(--font-display)] text-xs"
                >
                  Jump to Next Table
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'profile' && (
        <ProfileModal
          state={state}
          houseRank={houseRank}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'leaderboard' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl retro-lounge-panel p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#EAB64D]/45">
              <div>
                <h2 className="font-[var(--font-vintage)] font-black text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
                  Club Leaderboard
                </h2>
                <p className="text-xs font-[var(--font-mono)] text-[#F6EFE2]/75">
                  Neighborhood Regulars · Chip Stacks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg retro-lounge-close"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {leaderboardEntries.map((entry, idx) => (
                <div
                  key={entry.name}
                  className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    entry.isYou
                      ? 'bg-[#E5A93B] text-[#1E1B18] border-2 border-[#1E1B18] shadow-[0_2px_0_#11191A]'
                      : 'retro-lounge-subcard'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-[var(--font-mono)] font-bold text-sm w-6 ${
                        entry.isYou ? 'text-[#1E1B18]' : 'text-[#F5B93A]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    {entry.isYou && (
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-[#1E1B18] shrink-0">
                        <img
                          src={selectedAvatar.src}
                          alt={state.profile.name}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={selectedAvatar.imageClass}
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">{entry.name}</div>
                      <div className={`text-[11px] ${entry.isYou ? 'opacity-80' : 'text-[#F6EFE2]/70'}`}>
                        {entry.rank}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-[var(--font-mono)] font-bold text-sm tabular-nums shrink-0 ${
                      entry.isYou ? 'text-[#1E1B18]' : 'text-[#FCE08B]'
                    }`}
                  >
                    {entry.chips.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'settings' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl retro-lounge-panel p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#EAB64D]/45">
              <h2 className="font-[var(--font-vintage)] font-black text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
                Club Settings
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg retro-lounge-close"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl retro-lounge-subcard p-3">
              <img
                src="/assets/club-icon.png"
                alt="Retro Card Club Installed Icon"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl border-2 border-[#EAB64D] object-cover shrink-0"
              />
              <div>
                <div className="font-bold text-sm text-[#F6EFE2]">Retro Card Club</div>
                <div className="text-xs text-[#F6EFE2]/75">
                  Four Games · One Club · Offline Ready
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onToggleMute}
                className="w-full retro-btn-sm bg-[#12454A] text-[#F6EFE2] rounded-xl py-2.5 px-4 font-bold text-sm flex items-center justify-between"
              >
                <span>Lounge Sound Effects</span>
                <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs">
                  {state.muted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-[#F47B6A]" /> Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#7DF0A7]" /> On
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveModal(null);
                  onReplaySplash();
                }}
                className="w-full retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl py-2.5 px-4 font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Splash Screen</span>
              </button>

              <div className="flex justify-center pt-1">
                <PWAInstallButton />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
