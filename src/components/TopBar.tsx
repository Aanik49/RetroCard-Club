import React from 'react';
import {BookOpen, Home, Paintbrush, Volume2, VolumeX} from 'lucide-react';
import {GAME_TABLES} from '../data/catalog';
import {ChipSkinId, ChipToast, ScreenId} from '../types/club';
import {soundEngine} from '../utils/sound';
import {ChipCounter} from './ChipDisplay';
import {PWAInstallButton} from './PWAInstallButton';

interface TopBarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  chips: number;
  chipSkin: ChipSkinId;
  toasts: ChipToast[];
  muted: boolean;
  onToggleMute: () => void;
  onOpenRules?: () => void;
  headerBg: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeScreen,
  onNavigate,
  chips,
  chipSkin,
  toasts,
  muted,
  onToggleMute,
  onOpenRules,
  headerBg,
}) => {
  const handleNav = (screen: ScreenId) => {
    if (screen !== activeScreen) {
      soundEngine.playClick();
      onNavigate(screen);
    }
  };

  return (
    <header
      style={{backgroundColor: headerBg}}
      className="sticky top-0 z-30 w-full border-b-[3px] border-[#1E1B18] shadow-[0_3px_0_rgba(30,27,24,0.35)]"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Home + Compact Table-Selection Bar */}
        <nav
          aria-label="Card Tables"
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 min-w-0"
        >
          <button
            type="button"
            onClick={() => handleNav('hub')}
            className={`retro-btn-sm rounded-xl px-2.5 sm:px-3 py-1.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-[var(--font-display)] whitespace-nowrap shrink-0 ${
              activeScreen === 'hub'
                ? 'bg-[#E5A93B] text-[#1E1B18]'
                : 'bg-[#F6EFE2] text-[#1E1B18]'
            }`}
            aria-current={activeScreen === 'hub' ? 'page' : undefined}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>Floor</span>
          </button>

          {GAME_TABLES.map((table) => {
            const isActive = activeScreen === table.id;
            return (
              <button
                key={table.id}
                type="button"
                onClick={() => handleNav(table.id)}
                style={
                  isActive
                    ? {backgroundColor: table.accentColor, color: table.accentText}
                    : undefined
                }
                className={`retro-btn-sm rounded-xl px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-[var(--font-display)] whitespace-nowrap shrink-0 ${
                  isActive ? '' : 'bg-[#F6EFE2]/92 text-[#1E1B18]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {table.shortTitle}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleNav('shop')}
            className={`retro-btn-sm rounded-xl px-2.5 sm:px-3 py-1.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-[var(--font-display)] whitespace-nowrap shrink-0 ${
              activeScreen === 'shop'
                ? 'bg-[#D95D39] text-[#F6EFE2]'
                : 'bg-[#F6EFE2]/92 text-[#1E1B18]'
            }`}
            aria-current={activeScreen === 'shop' ? 'page' : undefined}
          >
            <Paintbrush className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Your Table</span>
            <span className="sm:hidden">Table</span>
          </button>
        </nav>

        {/* Right: Persistent Chip Counter + Rules + Audio + PWA Install */}
        <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ChipCounter
            chips={chips}
            skin={chipSkin}
            compact
            onClick={() => handleNav('shop')}
          />

          {onOpenRules && (
            <button
              type="button"
              onClick={onOpenRules}
              className="retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl px-2 sm:px-2.5 py-1.5 inline-flex items-center gap-1 text-xs sm:text-sm font-[var(--font-display)] whitespace-nowrap shrink-0"
              aria-label="Game rules"
              title="Game rules"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Rules</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            className="retro-btn-sm bg-[#F6EFE2] text-[#1E1B18] rounded-xl p-1.5 sm:p-2 shrink-0"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound (M)' : 'Mute sound (M)'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <div className="hidden md:block">
            <PWAInstallButton compact />
          </div>

          {/* Floating Chip Payout Toasts */}
          <div className="pointer-events-none absolute right-0 top-12 flex flex-col items-end gap-1 z-40">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`animate-chip-float rounded-xl retro-panel-sm px-3 py-1 font-[var(--font-mono)] font-bold text-xs sm:text-sm whitespace-nowrap ${
                  toast.amount >= 0
                    ? 'bg-[#3E8A63] text-[#F6EFE2]'
                    : 'bg-[#B9382C] text-[#F6EFE2]'
                }`}
              >
                {toast.amount >= 0 ? `+${toast.amount}` : toast.amount} · {toast.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
