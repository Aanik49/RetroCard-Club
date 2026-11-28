import React, {useCallback, useEffect, useState} from 'react';
import {ArrowDown, ArrowUp, RotateCcw, Trophy} from 'lucide-react';
import {EquippedCosmetics, PlayingCard} from '../types/club';
import {createDeck, formatRank, isRedSuit, shuffleDeck, suitSymbol} from '../utils/cards';
import {soundEngine} from '../utils/sound';
import {PlayingCardView} from './PlayingCardView';

interface HigherOrLowerGameProps {
  equipped: EquippedCosmetics;
  bestStreak: number;
  onRoundComplete: (params: {
    chipsEarned: number;
    xpEarned: number;
    won: boolean;
    score: number;
    toastLabel: string;
  }) => void;
}

const STREAK_MILESTONES = [
  {at: 5, bonus: 5},
  {at: 10, bonus: 15},
  {at: 20, bonus: 40},
];

function pluralChips(n: number): string {
  return `${n} ${n === 1 ? 'chip' : 'chips'}`;
}

export const HigherOrLowerGame: React.FC<HigherOrLowerGameProps> = ({
  equipped,
  bestStreak,
  onRoundComplete,
}) => {
  const [shoe, setShoe] = useState<PlayingCard[]>(() => shuffleDeck(createDeck('hilo')));
  const [currentCard, setCurrentCard] = useState<PlayingCard>(() => shoe[0]);
  const [deckIndex, setDeckIndex] = useState(1);
  const [history, setHistory] = useState<PlayingCard[]>([]);
  const [streak, setStreak] = useState(0);
  const [roundChips, setRoundChips] = useState(0);
  const [bonusAwarded, setBonusAwarded] = useState<number[]>([]);
  const [phase, setPhase] = useState<'playing' | 'ended'>('playing');
  const [statusMsg, setStatusMsg] = useState('Call whether the next card is Higher or Lower.');
  const [statusTone, setStatusTone] = useState<'neutral' | 'win' | 'loss'>('neutral');
  const [revealCard, setRevealCard] = useState<PlayingCard | null>(null);

  const startFreshRun = useCallback(() => {
    soundEngine.playCardDeal();
    const fresh = shuffleDeck(createDeck('hilo'));
    setShoe(fresh);
    setCurrentCard(fresh[0]);
    setDeckIndex(1);
    setHistory([]);
    setStreak(0);
    setRoundChips(0);
    setBonusAwarded([]);
    setRevealCard(null);
    setPhase('playing');
    setStatusTone('neutral');
    setStatusMsg('Fresh shoe cut. Call Higher or Lower on the next card!');
  }, []);

  const drawNextCard = useCallback((): PlayingCard => {
    if (deckIndex < shoe.length) {
      const next = shoe[deckIndex];
      setDeckIndex((idx) => idx + 1);
      return next;
    }
    const reshuffled = shuffleDeck(createDeck('hilo-refill'));
    setShoe(reshuffled);
    setDeckIndex(1);
    return reshuffled[0];
  }, [deckIndex, shoe]);

  const finishRun = useCallback(
    (finalStreak: number, finalChips: number, won: boolean, reason: string) => {
      setPhase('ended');
      setStatusTone(won ? 'win' : 'loss');
      setStatusMsg(reason);
      onRoundComplete({
        chipsEarned: finalChips,
        xpEarned: Math.max(8, finalStreak * 4 + 6),
        won: finalStreak >= 3 || won,
        score: finalStreak,
        toastLabel: finalStreak >= 5 ? `${finalStreak} Streak Payout` : 'Hi-Lo Payout',
      });
    },
    [onRoundComplete]
  );

  const handleGuess = useCallback(
    (direction: 'higher' | 'lower') => {
      if (phase !== 'playing') return;
      soundEngine.playCardFlip();

      const nextCard = drawNextCard();

      if (nextCard.rank === currentCard.rank) {
        // Tie = Friendly House Push (advance card & log previous card in recent history)
        setHistory((prev) => [currentCard, ...prev].slice(0, 6));
        setCurrentCard(nextCard);
        setStatusTone('neutral');
        setStatusMsg(
          `Push! Another ${formatRank(nextCard.rank)} — your ${streak} streak stays alive.`
        );
        return;
      }

      const isHigher = nextCard.rank > currentCard.rank;
      const correct =
        (direction === 'higher' && isHigher) || (direction === 'lower' && !isHigher);

      if (correct) {
        const nextStreak = streak + 1;
        let earnedNow = 1;
        let milestoneHit: number | null = null;

        for (const m of STREAK_MILESTONES) {
          if (nextStreak === m.at && !bonusAwarded.includes(m.at)) {
            earnedNow += m.bonus;
            milestoneHit = m.at;
            setBonusAwarded((prev) => [...prev, m.at]);
          }
        }

        const nextRoundChips = roundChips + earnedNow;
        setHistory((prev) => [currentCard, ...prev].slice(0, 6));
        setCurrentCard(nextCard);
        setStreak(nextStreak);
        setRoundChips(nextRoundChips);
        setStatusTone('win');

        if (milestoneHit) {
          soundEngine.playFanfare();
          const mObj = STREAK_MILESTONES.find((m) => m.at === milestoneHit)!;
          setStatusMsg(
            `Streak ${milestoneHit} Bonus! +${mObj.bonus} bonus chips (+1 guess) added to your pot!`
          );
        } else {
          soundEngine.playSuccess();
          setStatusMsg(
            `Spot on! ${formatRank(nextCard.rank)} was ${direction}. +1 chip secured (${pluralChips(nextRoundChips)} in pot).`
          );
        }
      } else {
        // Do NOT push currentCard into history on miss because currentCard stays visible on the felt
        soundEngine.playMiss();
        setRevealCard(nextCard);
        const missText =
          roundChips > 0
            ? `Missed! Flipped a ${formatRank(nextCard.rank)}. You keep the ${pluralChips(roundChips)} earned this run.`
            : `Missed! Flipped a ${formatRank(nextCard.rank)}. Deal a fresh shoe to start a new streak!`;
        finishRun(streak, roundChips, false, missText);
      }
    },
    [phase, drawNextCard, currentCard, streak, bonusAwarded, roundChips, finishRun]
  );

  const handleBankAndEnd = useCallback(() => {
    if (phase !== 'playing' || streak === 0) return;
    soundEngine.playFanfare();
    finishRun(
      streak,
      roundChips,
      true,
      `Cashed out cleanly on a ${streak}-card streak for +${pluralChips(roundChips)}!`
    );
  }, [phase, streak, roundChips, finishRun]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'playing') {
        if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'h') {
          e.preventDefault();
          handleGuess('higher');
        } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'l') {
          e.preventDefault();
          handleGuess('lower');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startFreshRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleGuess, startFreshRun]);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col min-h-[calc(100dvh-4rem)] justify-between gap-4">
      {/* Compact Table Header */}
      <div className="shrink-0 rounded-2xl retro-lounge-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-[#D95D39] text-[#F6EFE2] border-2 border-[#1E1B18] px-2.5 py-0.5 font-[var(--font-mono)] font-bold text-xs">
            TABLE 01
          </span>
          <h1 className="font-[var(--font-display)] text-lg sm:text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
            Higher or Lower Streak
          </h1>
        </div>

        <div className="flex items-center gap-4 font-[var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums text-[#F6EFE2]">
          <span>
            Streak: <strong className="text-[#F5B93A] text-base">{streak}</strong>
          </span>
          <span>
            Pot: <strong className="text-[#7DF0A7] text-base">+{roundChips}</strong>
          </span>
          <span className="hidden sm:inline text-[#F6EFE2]/75">
            Best: {Math.max(bestStreak, streak)}
          </span>
        </div>
      </div>

      {/* Main Felt Play Area (Non-overlapping normal flex flow) */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-1">
        {/* Streak Milestone Bar (5 / 10 / 20) */}
        <div className="w-full max-w-md rounded-2xl retro-lounge-panel-sm px-4 py-2.5">
          <div className="flex items-center justify-between text-[11px] font-[var(--font-mono)] font-bold text-[#F6EFE2]/80 mb-1.5">
            <span>Streak Bonuses (Ace is High)</span>
            <span className="text-[#F5B93A]">{Math.min(streak, 20)} / 20</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {STREAK_MILESTONES.map((m) => {
              const reached = streak >= m.at;
              return (
                <div
                  key={m.at}
                  className={`rounded-xl px-2 py-1 text-center font-[var(--font-mono)] text-xs font-bold transition-colors ${
                    reached
                      ? 'bg-[#3E8A63] text-[#F6EFE2] border-2 border-[#1E1B18]'
                      : 'retro-lounge-subcard text-[#F6EFE2]/80'
                  }`}
                >
                  {m.at}x → +{m.bonus}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Card Showdown */}
        <div className="flex items-center justify-center gap-5 sm:gap-9">
          <div className="flex flex-col items-center gap-2">
            <span className="font-[var(--font-mono)] text-xs font-bold uppercase tracking-wider text-[#F6EFE2]/85">
              Current Card
            </span>
            <div key={currentCard.id} className="animate-card-pop">
              <PlayingCardView
                card={currentCard}
                cardFace={equipped.cardFace}
                size="lg"
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="font-[var(--font-mono)] text-xs font-bold uppercase tracking-wider text-[#F6EFE2]/85">
              {revealCard ? 'Revealed' : 'Next Card'}
            </span>
            {revealCard ? (
              <div key={revealCard.id} className="animate-card-pop">
                <PlayingCardView
                  card={revealCard}
                  cardFace={equipped.cardFace}
                  size="lg"
                  className="ring-4 ring-[#B9382C]"
                />
              </div>
            ) : (
              <PlayingCardView
                faceDown
                cardBack={equipped.cardBack}
                size="lg"
              />
            )}
          </div>
        </div>

        {/* Status Feedback Banner */}
        <div
          className={`w-full max-w-lg rounded-2xl px-4 py-3 text-center text-sm font-bold ${
            statusTone === 'win'
              ? 'bg-[#3E8A63] text-[#F6EFE2] retro-panel-sm'
              : statusTone === 'loss'
                ? 'bg-[#B9382C] text-[#F6EFE2] retro-panel-sm'
                : 'retro-lounge-panel-sm text-[#F6EFE2]'
          }`}
        >
          {statusMsg}
        </div>

        {/* Recent History Strip */}
        {history.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-[var(--font-mono)] text-[11px] font-bold text-[#F6EFE2]/75 uppercase">
              Recent:
            </span>
            <div className="flex items-center gap-1.5">
              {history.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className={`rounded-lg bg-[#F6EFE2] border-2 border-[#1E1B18] px-2 py-0.5 font-[var(--font-mono)] font-bold text-xs ${
                    isRedSuit(c.suit) ? 'text-[#B9382C]' : 'text-[#1E1B18]'
                  }`}
                >
                  {formatRank(c.rank)}
                  {suitSymbol(c.suit)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Thumb-Reach Action Controls (Non-sticky so it never overlaps cards or history!) */}
      <div className="shrink-0 w-full max-w-lg mx-auto pb-2">
        {phase === 'playing' ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleGuess('lower')}
                className="retro-btn bg-[#F6EFE2] hover:bg-[#FAF5EA] text-[#1E1B18] rounded-2xl py-4 px-4 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2"
              >
                <ArrowDown className="w-5 h-5 text-[#B9382C]" />
                <span>Lower</span>
              </button>

              <button
                type="button"
                onClick={() => handleGuess('higher')}
                className="retro-btn bg-[#D95D39] hover:bg-[#E16945] text-[#F6EFE2] rounded-2xl py-4 px-4 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2"
              >
                <ArrowUp className="w-5 h-5 text-[#E5A93B]" />
                <span>Higher</span>
              </button>
            </div>

            {streak > 0 && (
              <button
                type="button"
                onClick={handleBankAndEnd}
                className="w-full retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl py-2.5 px-4 font-[var(--font-display)] text-xs sm:text-sm inline-flex items-center justify-center gap-2"
              >
                <Trophy className="w-4 h-4" />
                <span>Cash Out +{pluralChips(roundChips)} &amp; Finish Run</span>
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={startFreshRun}
            className="w-full retro-btn bg-[#D95D39] text-[#F6EFE2] rounded-2xl py-4 px-6 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Deal New Streak</span>
          </button>
        )}
      </div>
    </div>
  );
};
