import React, {useCallback, useEffect, useState} from 'react';
import {BookOpen, RotateCcw, Sparkles, X} from 'lucide-react';
import {EquippedCosmetics, PlayingCard} from '../types/club';
import {
  POKER_PAYOUT_TABLE,
  PokerEvaluation,
  chooseDealerHolds,
  comparePokerHands,
  createDeck,
  evaluatePokerHand,
  shuffleDeck,
} from '../utils/cards';
import {soundEngine} from '../utils/sound';
import {PlayingCardView} from './PlayingCardView';

interface LuckyDrawPokerGameProps {
  equipped: EquippedCosmetics;
  bestPayout: number;
  onRoundComplete: (params: {
    chipsEarned: number;
    xpEarned: number;
    won: boolean;
    score: number;
    toastLabel: string;
  }) => void;
}

const TABLE_WIN_BONUS = 5;

export const LuckyDrawPokerGame: React.FC<LuckyDrawPokerGameProps> = ({
  equipped,
  bestPayout,
  onRoundComplete,
}) => {
  const [phase, setPhase] = useState<'holding' | 'showdown'>('holding');
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [playerCards, setPlayerCards] = useState<PlayingCard[]>([]);
  const [dealerCards, setDealerCards] = useState<PlayingCard[]>([]);
  const [holds, setHolds] = useState<boolean[]>([false, false, false, false, false]);
  const [playerEval, setPlayerEval] = useState<PokerEvaluation | null>(null);
  const [dealerEval, setDealerEval] = useState<PokerEvaluation | null>(null);
  const [showdownResult, setShowdownResult] = useState<{
    beatDealer: boolean;
    tiedDealer: boolean;
    handChips: number;
    bonusChips: number;
    totalChips: number;
  } | null>(null);
  const [showPaytable, setShowPaytable] = useState(false);

  const dealNewHand = useCallback(() => {
    soundEngine.playCardDeal();
    const fresh = shuffleDeck(createDeck('poker'));
    const pHand = fresh.slice(0, 5);
    const dHand = fresh.slice(5, 10);
    const remaining = fresh.slice(10);

    setDeck(remaining);
    setPlayerCards(pHand);
    setDealerCards(dHand);
    setHolds([false, false, false, false, false]);
    setPlayerEval(evaluatePokerHand(pHand));
    setDealerEval(null);
    setShowdownResult(null);
    setPhase('holding');
  }, []);

  useEffect(() => {
    dealNewHand();
  }, [dealNewHand]);

  const toggleHold = useCallback(
    (idx: number) => {
      if (phase !== 'holding') return;
      soundEngine.playClick();
      setHolds((prev) => prev.map((h, i) => (i === idx ? !h : h)));
    },
    [phase]
  );

  const handleDraw = useCallback(() => {
    if (phase !== 'holding' || playerCards.length !== 5) return;
    soundEngine.playCardFlip();

    let cursor = 0;
    const nextPlayerHand = playerCards.map((card, idx) => {
      if (holds[idx]) return card;
      const replacement = deck[cursor] ?? card;
      cursor += 1;
      return replacement;
    });

    // Lounge Dealer also performs a smart draw
    const dealerHolds = chooseDealerHolds(dealerCards);
    const nextDealerHand = dealerCards.map((card, idx) => {
      if (dealerHolds[idx]) return card;
      const replacement = deck[cursor] ?? card;
      cursor += 1;
      return replacement;
    });

    const finalPlayerEval = evaluatePokerHand(nextPlayerHand);
    const finalDealerEval = evaluatePokerHand(nextDealerHand);
    const cmp = comparePokerHands(finalPlayerEval, finalDealerEval);

    const beatDealer = cmp > 0;
    const tiedDealer = cmp === 0;
    const handChips = finalPlayerEval.payout;
    const bonusChips = beatDealer ? TABLE_WIN_BONUS : tiedDealer ? 2 : 0;
    const totalChips = handChips + bonusChips;

    setPlayerCards(nextPlayerHand);
    setDealerCards(nextDealerHand);
    setPlayerEval(finalPlayerEval);
    setDealerEval(finalDealerEval);
    setShowdownResult({
      beatDealer,
      tiedDealer,
      handChips,
      bonusChips,
      totalChips,
    });
    setPhase('showdown');

    if (totalChips >= 20) {
      soundEngine.playFanfare();
    } else if (totalChips > 0) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playMiss();
    }

    onRoundComplete({
      chipsEarned: totalChips,
      xpEarned: beatDealer ? 26 : 16,
      won: beatDealer || handChips >= 5,
      score: totalChips,
      toastLabel:
        handChips > 0
          ? finalPlayerEval.name
          : beatDealer
            ? 'House Table Win'
            : 'Poker Hand',
    });
  }, [phase, playerCards, holds, deck, dealerCards, onRoundComplete]);

  // Keyboard shortcuts: 1-5 toggle hold, Space/Enter draw or deal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showPaytable) {
        if (e.key === 'Escape') setShowPaytable(false);
        return;
      }
      if (phase === 'holding' && ['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        toggleHold(Number(e.key) - 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (phase === 'holding') handleDraw();
        else dealNewHand();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, showPaytable, toggleHold, handleDraw, dealNewHand]);

  const heldCount = holds.filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col min-h-[calc(100dvh-4rem)] justify-between gap-4">
      {/* Top Bar */}
      <div className="rounded-2xl retro-lounge-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-[#B9382C] text-[#F6EFE2] border-2 border-[#1E1B18] px-2.5 py-0.5 font-[var(--font-mono)] font-bold text-xs">
            TABLE 04
          </span>
          <h1 className="font-[var(--font-display)] text-lg sm:text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
            Lucky Draw Poker
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {bestPayout > 0 && (
            <span className="hidden sm:inline font-[var(--font-mono)] text-xs font-bold text-[#F6EFE2]/80 tabular-nums">
              Best Payout: <strong className="text-[#F5B93A]">+{bestPayout}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowPaytable((v) => !v);
            }}
            className="retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl px-3 py-1.5 font-[var(--font-display)] text-xs inline-flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Payouts</span>
          </button>
        </div>
      </div>

      {/* Main Felt Area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-5 py-1">
        {/* House Dealer Hand */}
        <div className="w-full max-w-xl flex flex-col items-center gap-2">
          <div className="flex items-center justify-between w-full px-1 text-xs font-[var(--font-mono)] font-bold text-[#F6EFE2]/90">
            <span>LOUNGE HOUSE HAND</span>
            <span>
              {phase === 'showdown' && dealerEval
                ? dealerEval.name
                : 'Reveals after Draw (+5 win bonus)'}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1 sm:gap-3 w-full">
            {dealerCards.map((card, idx) => (
              <PlayingCardView
                key={card.id}
                card={card}
                faceDown={phase === 'holding'}
                cardBack={equipped.cardBack}
                cardFace={equipped.cardFace}
                size="poker-sm"
                highlighted={
                  phase === 'showdown' &&
                  Boolean(dealerEval?.scoringIndices.includes(idx))
                }
              />
            ))}
          </div>
        </div>

        {/* Center Result / Current Hand Readout */}
        <div
          className={`w-full max-w-xl rounded-2xl px-4 py-3 text-center ${
            showdownResult
              ? showdownResult.totalChips > 0
                ? 'bg-[#3E8A63] text-[#F6EFE2] retro-panel-sm'
                : 'bg-[#B9382C] text-[#F6EFE2] retro-panel-sm'
              : 'retro-lounge-panel-sm text-[#F6EFE2]'
          }`}
        >
          {phase === 'holding' ? (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-bold">
              <span>
                Current Hand:{' '}
                <strong className="font-[var(--font-display)] text-[#FCE08B]">
                  {playerEval?.name ?? 'Dealing...'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-[var(--font-mono)] text-[#F6EFE2]/85">
                Tap cards to HOLD ({heldCount}/5 held)
              </span>
            </div>
          ) : showdownResult ? (
            <div className="space-y-0.5">
              <div className="font-[var(--font-display)] text-base sm:text-lg">
                {playerEval?.name}
                {showdownResult.beatDealer
                  ? ' · Beat the House!'
                  : showdownResult.tiedDealer
                    ? ' · Split Table!'
                    : ' · House Wins Table'}
              </div>
              <div className="font-[var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums">
                Hand Rank: +{showdownResult.handChips} · Table Bonus: +
                {showdownResult.bonusChips} →{' '}
                <span className="underline">
                  Total +{showdownResult.totalChips}{' '}
                  {showdownResult.totalChips === 1 ? 'chip' : 'chips'}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Player's 5-Card Hand */}
        <div className="w-full max-w-2xl flex flex-col items-center gap-2">
          <div className="flex items-center justify-between w-full max-w-xl px-1 text-xs font-[var(--font-mono)] font-bold text-[#E5A93B]">
            <span>YOUR HAND {phase === 'holding' ? '(TAP OR KEYS 1-5 TO HOLD)' : ''}</span>
            {phase === 'holding' && playerEval && playerEval.payout > 0 && (
              <span>Current Value: +{playerEval.payout} chips</span>
            )}
          </div>
          <div className="flex items-center justify-center gap-1 sm:gap-3 w-full">
            {playerCards.map((card, idx) => (
              <div key={card.id} className="animate-card-pop">
                <PlayingCardView
                  card={card}
                  cardFace={equipped.cardFace}
                  size="poker-md"
                  selected={phase === 'holding' && holds[idx]}
                  matched={
                    phase === 'showdown' &&
                    Boolean(playerEval?.scoringIndices.includes(idx)) &&
                    (playerEval?.payout ?? 0) > 0
                  }
                  badgeText={phase === 'holding' && holds[idx] ? 'HELD' : undefined}
                  onClick={phase === 'holding' ? () => toggleHold(idx) : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Thumb-Zone Controls */}
      <div className="shrink-0 w-full max-w-lg mx-auto pb-2">
        {phase === 'holding' ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHolds(heldCount === 5 ? [false, false, false, false, false] : [true, true, true, true, true]);
              }}
              className="retro-btn-sm bg-[#F6EFE2] text-[#1E1B18] rounded-2xl px-4 py-4 font-[var(--font-display)] text-xs sm:text-sm whitespace-nowrap shrink-0"
            >
              {heldCount === 5 ? 'Clear' : 'Stand Pat'}
            </button>

            <button
              type="button"
              onClick={handleDraw}
              className="flex-1 retro-btn bg-[#D95D39] hover:bg-[#E16945] text-[#F6EFE2] rounded-2xl py-4 px-5 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5 text-[#E5A93B]" />
              <span>
                {heldCount === 5
                  ? 'Showdown (Keep All 5)'
                  : `Draw ${5 - heldCount} Card${5 - heldCount === 1 ? '' : 's'}`}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={dealNewHand}
            className="w-full retro-btn bg-[#B9382C] text-[#F6EFE2] rounded-2xl py-4 px-6 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Deal Next Hand</span>
          </button>
        )}
      </div>

      {/* Paytable Modal */}
      {showPaytable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setShowPaytable(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl retro-lounge-panel p-5 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#EAB64D]/45">
              <div>
                <h2 className="font-[var(--font-display)] text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
                  Lucky Draw Payouts
                </h2>
                <p className="text-xs font-[var(--font-mono)] text-[#F6EFE2]/75">
                  Plus +{TABLE_WIN_BONUS} chips whenever you beat the Lounge House!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaytable(false)}
                className="p-1.5 rounded-lg retro-lounge-close"
                aria-label="Close paytable"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#EAB64D]/25">
              {POKER_PAYOUT_TABLE.map((row) => (
                <div
                  key={row.name}
                  className="py-2 flex items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <div className="font-bold text-[#F6EFE2]">{row.name}</div>
                    <div className="text-xs text-[#F6EFE2]/70">{row.note}</div>
                  </div>
                  <div className="font-[var(--font-mono)] font-bold text-[#F5B93A] tabular-nums shrink-0">
                    +{row.payout}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowPaytable(false)}
              className="mt-4 w-full retro-btn bg-[#E5A93B] text-[#1E1B18] rounded-xl py-2.5 font-[var(--font-display)] text-sm"
            >
              Back to Table
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
