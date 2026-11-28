import React, {useEffect, useRef, useState} from 'react';
import {Check, Pencil, X} from 'lucide-react';
import {PROFILE_AVATARS, getProfileAvatar} from '../data/avatars';
import {GAME_TABLES, HouseRankInfo, getTableLevelFromXp} from '../data/catalog';
import {ClubState, GameId, PlayerProfile, ProfileAvatarId} from '../types/club';
import {soundEngine} from '../utils/sound';

interface ProfileModalProps {
  state: ClubState;
  houseRank: HouseRankInfo;
  onUpdateProfile: (updates: Partial<PlayerProfile>) => void;
  onClose: () => void;
}

function formatBestScore(gameId: GameId, score: number): string {
  if (score <= 0) return '—';
  switch (gameId) {
    case 'hilo':
      return `${score} streak`;
    case 'speed':
      return `${score} ${score === 1 ? 'win' : 'wins'}`;
    case 'peek':
      return `${score} ${score === 1 ? 'move' : 'moves'}`;
    case 'poker':
      return `+${score} chips`;
  }
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  state,
  houseRank,
  onUpdateProfile,
  onClose,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(state.profile.name);
  const [savedToast, setSavedToast] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(state.profile.name);
  }, [state.profile.name]);

  useEffect(() => {
    if (editingName) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingName]);

  const currentAvatar = getProfileAvatar(state.profile.avatarId);

  const totalRounds = GAME_TABLES.reduce(
    (sum, t) => sum + state.tables[t.id].roundsPlayed,
    0
  );
  const totalWins = GAME_TABLES.reduce(
    (sum, t) => sum + state.tables[t.id].wins,
    0
  );
  const winRate =
    totalRounds > 0 ? `${Math.round((totalWins / totalRounds) * 100)}%` : '—';

  const handleSaveName = () => {
    const cleaned = draftName.trim().slice(0, 24);
    soundEngine.playClick();
    onUpdateProfile({name: cleaned || 'Club Regular'});
    setEditingName(false);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1600);
  };

  const handleCancelName = () => {
    soundEngine.playClick();
    setDraftName(state.profile.name);
    setEditingName(false);
  };

  const handleSelectAvatar = (avatarId: ProfileAvatarId) => {
    soundEngine.playClick();
    onUpdateProfile({avatarId});
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto no-scrollbar rounded-2xl retro-lounge-panel p-5 space-y-4"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#EAB64D]/45">
          <div>
            <h2 className="font-[var(--font-vintage)] font-black text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
              Club Profile
            </h2>
            <p className="text-xs font-[var(--font-mono)] text-[#F6EFE2]/75">
              {houseRank.title} · Lv.{houseRank.level} · Tier {houseRank.tierUnlocked} of 4
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg retro-lounge-close"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Member Identity & Name Editor */}
        <div className="rounded-xl retro-lounge-subcard p-3.5 flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-full overflow-hidden border-[2.5px] border-[#FCE08B] bg-[#0B2E2F] shadow-[0_4px_12px_rgba(0,0,0,0.45)] shrink-0">
            <img
              src={currentAvatar.src}
              alt={currentAvatar.label}
              referrerPolicy="no-referrer"
              draggable={false}
              className={currentAvatar.imageClass}
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveName();
                }}
                className="space-y-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') handleCancelName();
                  }}
                  maxLength={24}
                  placeholder="Enter display name"
                  aria-label="Player display name"
                  className="w-full rounded-lg bg-[#051B1D] border border-[#EAB64D] px-2.5 py-1.5 text-sm font-bold text-[#F6EFE2] placeholder:text-[#F6EFE2]/40 focus:outline-none focus:ring-2 focus:ring-[#FCE08B]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-lg px-3 py-1 text-xs font-extrabold whitespace-nowrap"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelName}
                    className="rounded-lg border border-[#EAB64D]/45 bg-[#0C3134] px-3 py-1 text-xs font-bold text-[#F6EFE2]/85 hover:text-[#F6EFE2] cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-[var(--font-vintage)] font-black text-lg text-[#FFF3D8] truncate leading-tight">
                    {state.profile.name}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setEditingName(true);
                    }}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#EAB64D]/65 bg-[#12454A] px-2.5 py-1 text-xs font-bold text-[#FCE08B] hover:brightness-110 active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
                    aria-label="Edit display name"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#F6EFE2]/75 font-[var(--font-mono)]">
                  <span>{currentAvatar.label}</span>
                  {savedToast ? (
                    <span className="text-[#7DF0A7] inline-flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  ) : (
                    <span className="tabular-nums text-[#F5B93A]">
                      {state.chips.toLocaleString()} chips
                    </span>
                  )}
                </div>

                <div className="h-2 rounded-full bg-[#05181A] border border-[#EAB64D]/50 overflow-hidden">
                  <div
                    style={{width: `${Math.max(10, houseRank.progressPct)}%`}}
                    className="h-full bg-gradient-to-r from-[#D98A1A] via-[#F2B738] to-[#FCE08B] transition-all duration-300"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* 8 Selectable Profile Pictures */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wide text-[#FCE08B]">
              Choose Profile Picture
            </h3>
            <span className="text-[11px] font-[var(--font-mono)] text-[#F6EFE2]/65">
              8 Portraits
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {PROFILE_AVATARS.map((avatar) => {
              const selected = avatar.id === state.profile.avatarId;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => handleSelectAvatar(avatar.id)}
                  className={`group relative rounded-xl p-1.5 flex flex-col items-center gap-1 cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] ${
                    selected
                      ? 'bg-[#175559] border-2 border-[#FCE08B] shadow-[0_0_12px_rgba(252,224,139,0.28)]'
                      : 'bg-[#082629]/85 border border-[#EAB64D]/35 hover:border-[#FCE08B]/75 hover:bg-[#0E393D]'
                  }`}
                  aria-label={`Select ${avatar.label} portrait`}
                  aria-pressed={selected}
                >
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-[2px] border-[#EAB64D]/80 bg-[#0A2B2D] shrink-0">
                    <img
                      src={avatar.src}
                      alt={avatar.label}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className={avatar.imageClass}
                    />
                  </div>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FCE08B] text-[#1E1B18] flex items-center justify-center shadow-sm"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold leading-tight truncate max-w-full ${
                      selected ? 'text-[#FCE08B]' : 'text-[#F6EFE2]/80'
                    }`}
                  >
                    {avatar.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Club Statistics */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold tracking-wide text-[#FCE08B]">
            Club Statistics
          </h3>

          {/* 4 Overall Career Metrics */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl retro-lounge-subcard px-3 py-2.5">
              <div className="text-[11px] text-[#F6EFE2]/70">Rounds Played</div>
              <div className="font-[var(--font-mono)] font-bold text-base text-[#FFF3D8] tabular-nums">
                {totalRounds.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl retro-lounge-subcard px-3 py-2.5">
              <div className="text-[11px] text-[#F6EFE2]/70">Win Rate</div>
              <div className="font-[var(--font-mono)] font-bold text-base text-[#7DF0A7] tabular-nums">
                {winRate}
              </div>
            </div>
            <div className="rounded-xl retro-lounge-subcard px-3 py-2.5">
              <div className="text-[11px] text-[#F6EFE2]/70">Lifetime Chips</div>
              <div className="font-[var(--font-mono)] font-bold text-base text-[#F5C249] tabular-nums">
                {state.lifetimeChips.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl retro-lounge-subcard px-3 py-2.5">
              <div className="text-[11px] text-[#F6EFE2]/70">Login Streak</div>
              <div className="font-[var(--font-mono)] font-bold text-base text-[#FFF3D8] tabular-nums">
                {state.daily.loginStreak} {state.daily.loginStreak === 1 ? 'Day' : 'Days'}
              </div>
            </div>
          </div>

          {/* Per-Table Breakdown */}
          <div className="space-y-2">
            {GAME_TABLES.map((t) => {
              const prog = state.tables[t.id];
              const lvl = getTableLevelFromXp(prog.xp);
              return (
                <div
                  key={t.id}
                  className="rounded-xl retro-lounge-subcard p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#F6EFE2]">
                    <span className="truncate">{t.title}</span>
                    <span className="font-[var(--font-mono)] text-[#F5B93A] shrink-0 tabular-nums">
                      Lv.{lvl.level}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#06181A] border border-[#EAB64D]/45 overflow-hidden">
                    <div
                      style={{width: `${lvl.pct}%`, backgroundColor: t.accentColor}}
                      className="h-full"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-[var(--font-mono)] text-[#F6EFE2]/75 tabular-nums">
                    <span>
                      {prog.roundsPlayed} {prog.roundsPlayed === 1 ? 'round' : 'rounds'} ·{' '}
                      {prog.wins} {prog.wins === 1 ? 'win' : 'wins'}
                    </span>
                    <span className="text-[#FCE08B]">
                      Best: {formatBestScore(t.id, prog.bestScore)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
