import React, {useEffect, useState} from 'react';
import {BookOpen, Sparkles, X} from 'lucide-react';
import {GAME_TABLES} from '../data/catalog';
import {GameId} from '../types/club';
import {POKER_PAYOUT_TABLE} from '../utils/cards';
import {soundEngine} from '../utils/sound';

interface RulesProps {
  isOpen: boolean;
  initialGame?: GameId;
  onClose: () => void;
}

interface PayoutRow {
  label: string;
  value: string;
  note?: string;
}

interface GameRuleContent {
  summary: string;
  steps: string[];
  payouts: PayoutRow[];
  tip: string;
}

const GAME_RULES: Record<GameId, GameRuleContent> = {
  hilo: {
    summary:
      'Predict whether the next card drawn from the deck is higher or lower than the face-up card to build a streak.',
    steps: [
      'Check the active face-up card. Aces are high (2 is lowest, Ace is highest).',
      'Choose Higher or Lower to call the next card from the deck.',
      'Matching ranks count as a friendly house push — your streak stays intact and the card advances.',
      'Cash out anytime to bank your streak, or keep pushing for milestone bonuses. Even on a miss, you keep every chip earned during the run.',
    ],
    payouts: [
      {label: 'Each Correct Call', value: '+1 chip'},
      {label: '5-Card Streak Milestone', value: '+5 chips'},
      {label: '10-Card Streak Milestone', value: '+15 chips'},
      {label: '20-Card Streak Milestone', value: '+40 chips'},
      {label: 'Missed Guess Penalty', value: '0 chips', note: 'Keep all run earnings'},
    ],
    tip: 'Middle cards (7, 8, 9) are the closest calls. Consider cashing out right after hitting a 5x or 10x milestone, or ride the odds on extreme cards like 2s, 3s, Kings, and Aces.',
  },
  speed: {
    summary:
      'Race head-to-head against the Lounge Dealer to clear your 7-card hand first by matching rank or suit.',
    steps: [
      'Both you and the dealer start with 7 cards and share one face-up center card.',
      'Play any card from your hand that matches the center card’s rank or suit.',
      'Any Ace is Wild and can be played on top of any center card at any time.',
      'If you have no valid match, tap the draw pile for a fresh card. The dealer plays or draws roughly every 2.35 seconds.',
    ],
    payouts: [
      {label: 'Clear Hand First', value: '+15 chips'},
      {
        label: 'Speed Bonus',
        value: '+1 / card',
        note: 'Per dealer card left (up to +5, max +20 total)',
      },
      {
        label: 'If Dealer Wins',
        value: '+2 / card',
        note: 'Per card you played (minimum +2 chips)',
      },
    ],
    tip: 'Hold onto an Ace until you are truly stuck without a rank or suit match, and favor suits you hold multiples of so you can chain quick plays ahead of the dealer.',
  },
  peek: {
    summary:
      'Flip cards two at a time to uncover matching pairs and clear the board in as few moves and seconds as possible.',
    steps: [
      'Pick either the 6 Pairs (12 cards) or 8 Pairs (16 cards) board layout.',
      'Tap any two face-down cards to peek at their rank and suit.',
      'Matching pairs stay locked face-up; mismatched cards turn back over after a short pause.',
      'Clear every pair on the board to finish. Your personal best tracks your fewest total moves.',
    ],
    payouts: [
      {label: 'Every Matched Pair', value: '+2 chips'},
      {
        label: '6-Pair Targets (≤ 11 moves / ≤ 35s)',
        value: '+8 / +12 chips',
        note: '1 target / both targets',
      },
      {
        label: '8-Pair Targets (≤ 16 moves / ≤ 50s)',
        value: '+10 / +16 chips',
        note: '1 target / both targets',
      },
    ],
    tip: 'Sweep fresh rows methodically on your opening turns before chasing pairs—remembering just three or four unseen spots in order makes beating the move target much easier.',
  },
  poker: {
    summary:
      'Make one strategic draw to build the strongest 5-card poker hand and outscore the Lounge Dealer at showdown.',
    steps: [
      'You are dealt 5 cards face-up against the dealer’s 5 hidden cards.',
      'Tap any cards you want to keep so they are marked HOLD.',
      'Press Draw to replace all unheld cards once. The dealer also draws to improve their hand.',
      'Both hands reveal at showdown — collect hand-rank payouts plus a table bonus if you beat or tie the dealer.',
    ],
    payouts: [
      ...POKER_PAYOUT_TABLE.map((row) => ({
        label: row.name,
        value: `+${row.payout} chips`,
        note: row.note,
      })),
      {
        label: 'Table Win Bonus',
        value: '+5 chips',
        note: 'Beat dealer (+2 chips on a tie)',
      },
    ],
    tip: 'Always hold any made pair, two pair, trips, or 4-card flush draw. Even a Low Pair (2s–10s) pays +3 chips and can improve to Two Pair, Three of a Kind, or a Full House.',
  },
};

export const Rules: React.FC<RulesProps> = ({
  isOpen,
  initialGame = 'hilo',
  onClose,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>(initialGame);

  useEffect(() => {
    if (isOpen) {
      setActiveGame(initialGame);
    }
  }, [isOpen, initialGame]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTable =
    GAME_TABLES.find((table) => table.id === activeGame) ?? GAME_TABLES[0];
  const ruleData = GAME_RULES[activeGame];

  const handleClose = () => {
    soundEngine.playClick();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto no-scrollbar rounded-2xl retro-lounge-panel p-5 space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b-2 border-[#EAB64D]/45">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-lg bg-[#14474B] border border-[#EAB64D]/70 flex items-center justify-center text-[#FCE08B] shrink-0"
            >
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="rules-modal-title"
                className="font-[var(--font-vintage)] font-black text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20] leading-tight"
              >
                House Rules
              </h2>
              <p className="text-xs font-[var(--font-mono)] text-[#F6EFE2]/75">
                How to play &amp; chip payouts for all 4 tables
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg retro-lounge-close shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
            aria-label="Close rules"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-Game Tab Bar */}
        <div
          role="tablist"
          aria-label="Card game rules"
          className="grid grid-cols-4 gap-1.5"
        >
          {GAME_TABLES.map((table) => {
            const isSelected = table.id === activeGame;
            return (
              <button
                key={table.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  if (table.id !== activeGame) {
                    soundEngine.playClick();
                    setActiveGame(table.id);
                  }
                }}
                style={
                  isSelected
                    ? {backgroundColor: table.accentColor, color: table.accentText}
                    : undefined
                }
                className={`rounded-xl px-2 py-2 text-xs sm:text-sm font-[var(--font-display)] font-bold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B] ${
                  isSelected
                    ? 'border-2 border-[#FCE08B] shadow-[0_3px_10px_rgba(0,0,0,0.35)]'
                    : 'bg-[#082629]/85 text-[#F6EFE2]/85 border border-[#EAB64D]/40 hover:border-[#FCE08B]/75 hover:text-[#FFF3D8]'
                }`}
              >
                {table.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Selected Game Overview */}
        <div className="rounded-xl retro-lounge-subcard p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-[var(--font-vintage)] font-black text-lg text-[#FFF3D8] leading-tight">
              {activeTable.title}
            </h3>
            <span className="text-[11px] font-[var(--font-mono)] font-bold text-[#F5B93A] whitespace-nowrap shrink-0">
              {activeTable.tagline}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#F6EFE2]/85 leading-relaxed">
            {ruleData.summary}
          </p>
        </div>

        {/* Step-by-Step Instructions */}
        <section className="space-y-2">
          <h4 className="text-xs font-bold tracking-wide text-[#FCE08B]">
            How to Play
          </h4>
          <ol className="rounded-xl retro-lounge-subcard p-3.5 space-y-2.5">
            {ruleData.steps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F6EFE2]/90 leading-snug"
              >
                <span className="font-[var(--font-mono)] font-bold text-[#F5B93A] tabular-nums shrink-0 mt-0.5">
                  {index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Scoring & Payouts */}
        <section className="space-y-2">
          <h4 className="text-xs font-bold tracking-wide text-[#FCE08B]">
            Scoring &amp; Payouts
          </h4>
          <div className="rounded-xl retro-lounge-subcard divide-y divide-[#EAB64D]/20 px-3.5">
            {ruleData.payouts.map((row) => (
              <div
                key={row.label}
                className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#FFF3D8] leading-tight">
                    {row.label}
                  </div>
                  {row.note && (
                    <div className="text-[11px] text-[#F6EFE2]/65 leading-tight mt-0.5">
                      {row.note}
                    </div>
                  )}
                </div>
                <span className="font-[var(--font-mono)] font-bold text-[#7DF0A7] tabular-nums whitespace-nowrap shrink-0">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* House Tip */}
        <div className="rounded-xl retro-lounge-subcard p-3.5 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-[#F5B93A] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-[#FCE08B]">House Tip</div>
            <p className="text-xs text-[#F6EFE2]/80 leading-relaxed">
              {ruleData.tip}
            </p>
          </div>
        </div>

        {/* Footer Action */}
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl px-5 py-2 text-xs sm:text-sm font-[var(--font-display)] font-extrabold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE08B]"
          >
            Back to Table
          </button>
        </div>
      </div>
    </div>
  );
};
