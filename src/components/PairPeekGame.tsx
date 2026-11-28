import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Clock, RotateCcw, Target} from 'lucide-react';
import {EquippedCosmetics, PlayingCard} from '../types/club';
import {createDeck, shuffleDeck} from '../utils/cards';
import {soundEngine} from '../utils/sound';
import {PlayingCardView} from './PlayingCardView';

interface PairPeekGameProps {
  equipped: EquippedCosmetics;
  bestMoves: number;
  onRoundComplete: (params: {
    chipsEarned: number;
    xpEarned: number;
    won: boolean;
    score: number;
    lowerIsBetter: boolean;
    toastLabel: string;
  }) => void;
}

interface PeekTile {
  uid: string;
  pairKey: string;
  card: PlayingCard;
  flipped: boolean;
  matched: boolean;
}

type BoardMode = 6 | 8; // 6 pairs (12 cards) or 8 pairs (16 cards)

const BOARD_CONFIG: Record<
  BoardMode,
  {
    pairs: number;
    moveTarget: number;
    timeTargetSec: number;
    singleTargetBonus: number;
    bothTargetBonus: number;
    gridClass: string;
  }
> = {
  6: {
    pairs: 6,
    moveTarget: 11,
    timeTargetSec: 35,
    singleTargetBonus: 8,
    bothTargetBonus: 12,
    gridClass: 'grid-cols-3 sm:grid-cols-4',
  },
  8: {
    pairs: 8,
    moveTarget: 16,
    timeTargetSec: 50,
    singleTargetBonus: 10,
    bothTargetBonus: 16,
    gridClass: 'grid-cols-4',
  },
};

function buildBoard(pairCount: BoardMode): PeekTile[] {
  const deck = shuffleDeck(createDeck('peek'));
  const chosen = deck.slice(0, pairCount);
  const doubled: PeekTile[] = [];
  chosen.forEach((card, idx) => {
    const key = `${card.suit}-${card.rank}`;
    doubled.push({
      uid: `tile-${idx}-a-${Math.random().toString(36).slice(2, 6)}`,
      pairKey: key,
      card,
      flipped: false,
      matched: false,
    });
    doubled.push({
      uid: `tile-${idx}-b-${Math.random().toString(36).slice(2, 6)}`,
      pairKey: key,
      card,
      flipped: false,
      matched: false,
    });
  });
  return shuffleDeck(doubled);
}

export const PairPeekGame: React.FC<PairPeekGameProps> = ({
  equipped,
  bestMoves,
  onRoundComplete,
}) => {
  const [mode, setMode] = useState<BoardMode>(8);
  const [tiles, setTiles] = useState<PeekTile[]>(() => buildBoard(8));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [pairsFound, setPairsFound] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [summaryText, setSummaryText] = useState(
    'Flip two cards to match pairs. Earn +2 chips per pair plus a target bonus!'
  );

  const flipBackTimeoutRef = useRef<number | null>(null);
  const cfg = BOARD_CONFIG[mode];

  const resetBoard = useCallback((nextMode: BoardMode) => {
    if (flipBackTimeoutRef.current) {
      window.clearTimeout(flipBackTimeoutRef.current);
      flipBackTimeoutRef.current = null;
    }
    soundEngine.playCardDeal();
    setMode(nextMode);
    setTiles(buildBoard(nextMode));
    setSelectedIds([]);
    setLocked(false);
    setMoves(0);
    setPairsFound(0);
    setElapsedSec(0);
    setStarted(false);
    setCompleted(false);
    setSummaryText(
      `Find all ${nextMode} pairs! Beat ${BOARD_CONFIG[nextMode].moveTarget} moves or ${BOARD_CONFIG[nextMode].timeTargetSec}s for a bonus.`
    );
  }, []);

  useEffect(() => {
    return () => {
      if (flipBackTimeoutRef.current) window.clearTimeout(flipBackTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!started || completed) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, completed]);

  const handleFlip = (tile: PeekTile) => {
    if (locked || completed || tile.flipped || tile.matched) return;

    if (!started) setStarted(true);
    soundEngine.playCardFlip();

    const nextTiles = tiles.map((t) => (t.uid === tile.uid ? {...t, flipped: true} : t));
    const nextSelected = [...selectedIds, tile.uid];
    setTiles(nextTiles);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLocked(true);

      const first = nextTiles.find((t) => t.uid === nextSelected[0])!;
      const second = nextTiles.find((t) => t.uid === nextSelected[1])!;

      if (first.pairKey === second.pairKey) {
        const nextPairs = pairsFound + 1;
        soundEngine.playSuccess();
        setPairsFound(nextPairs);
        setTiles((prev) =>
          prev.map((t) =>
            t.uid === first.uid || t.uid === second.uid ? {...t, matched: true} : t
          )
        );
        setSelectedIds([]);
        setLocked(false);

        if (nextPairs === cfg.pairs) {
          setCompleted(true);
          const underMoves = nextMoves <= cfg.moveTarget;
          const underTime = elapsedSec <= cfg.timeTargetSec;
          const pairChips = cfg.pairs * 2;
          const targetBonus =
            underMoves && underTime
              ? cfg.bothTargetBonus
              : underMoves || underTime
                ? cfg.singleTargetBonus
                : 0;
          const totalChips = pairChips + targetBonus;

          soundEngine.playFanfare();
          const bonusDetail =
            underMoves && underTime
              ? `Both Targets Cleared (+${targetBonus})`
              : underMoves
                ? `Under Move Target (+${targetBonus})`
                : underTime
                  ? `Under Time Target (+${targetBonus})`
                  : 'All Pairs Found';

          setSummaryText(
            `Table cleared in ${nextMoves} moves (${elapsedSec}s)! ${pairChips} pair chips${
              targetBonus > 0 ? ` + ${targetBonus} bonus` : ''
            } = +${totalChips} chips!`
          );

          onRoundComplete({
            chipsEarned: totalChips,
            xpEarned: mode === 8 ? 30 : 22,
            won: true,
            score: nextMoves,
            lowerIsBetter: true,
            toastLabel: bonusDetail,
          });
        } else {
          setSummaryText(`Pair #${nextPairs} matched! (+2 chips locked in)`);
        }
      } else {
        setSummaryText('Not a match — remember their spots!');
        flipBackTimeoutRef.current = window.setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.uid === first.uid || t.uid === second.uid ? {...t, flipped: false} : t
            )
          );
          setSelectedIds([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col min-h-[calc(100dvh-4rem)] justify-between gap-4">
      {/* Top Bar */}
      <div className="rounded-2xl retro-lounge-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-[#257C82] text-[#F6EFE2] border-2 border-[#1E1B18] px-2.5 py-0.5 font-[var(--font-mono)] font-bold text-xs">
            TABLE 03
          </span>
          <h1 className="font-[var(--font-display)] text-lg sm:text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
            Pair Peek
          </h1>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 font-[var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums text-[#F6EFE2]">
          <span>
            Pairs: <strong className="text-[#7DF0A7]">{pairsFound}/{cfg.pairs}</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Target className="w-3.5 h-3.5 text-[#F5B93A]" />
            <span className={moves <= cfg.moveTarget ? 'text-[#F6EFE2]' : 'text-[#F47B6A]'}>
              {moves}/{cfg.moveTarget}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#7DF0A7]" />
            <span className={elapsedSec <= cfg.timeTargetSec ? 'text-[#F6EFE2]' : 'text-[#F47B6A]'}>
              {elapsedSec}s/{cfg.timeTargetSec}s
            </span>
          </span>
          {bestMoves > 0 && (
            <span className="hidden md:inline text-[#F6EFE2]/75">Best: {bestMoves}m</span>
          )}
        </div>
      </div>

      {/* Card Grid Playfield */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div
          className={`grid ${cfg.gridClass} gap-2 sm:gap-3.5 justify-items-center max-w-xl w-full mx-auto`}
        >
          {tiles.map((tile) => {
            const isFaceUp = tile.flipped || tile.matched;
            return (
              <div key={tile.uid} className={tile.matched ? 'opacity-90' : ''}>
                <PlayingCardView
                  card={tile.card}
                  faceDown={!isFaceUp}
                  cardBack={equipped.cardBack}
                  cardFace={equipped.cardFace}
                  size="sm"
                  matched={tile.matched}
                  onClick={() => handleFlip(tile)}
                  disabled={locked || isFaceUp}
                />
              </div>
            );
          })}
        </div>

        {/* Status Banner */}
        <div
          className={`w-full max-w-lg rounded-2xl px-4 py-2.5 text-center text-xs sm:text-sm font-bold ${
            completed
              ? 'bg-[#3E8A63] text-[#F6EFE2] retro-panel-sm'
              : 'retro-lounge-panel-sm text-[#F6EFE2]'
          }`}
        >
          {summaryText}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="shrink-0 w-full max-w-lg mx-auto flex items-center gap-2.5 pb-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => resetBoard(6)}
            className={`retro-btn-sm rounded-xl px-3 py-3 font-[var(--font-display)] text-xs whitespace-nowrap ${
              mode === 6 ? 'bg-[#E5A93B] text-[#1E1B18]' : 'bg-[#F6EFE2] text-[#1E1B18]'
            }`}
          >
            6 Pairs
          </button>
          <button
            type="button"
            onClick={() => resetBoard(8)}
            className={`retro-btn-sm rounded-xl px-3 py-3 font-[var(--font-display)] text-xs whitespace-nowrap ${
              mode === 8 ? 'bg-[#E5A93B] text-[#1E1B18]' : 'bg-[#F6EFE2] text-[#1E1B18]'
            }`}
          >
            8 Pairs
          </button>
        </div>

        <button
          type="button"
          onClick={() => resetBoard(mode)}
          className="flex-1 retro-btn bg-[#257C82] text-[#F6EFE2] rounded-2xl py-3 px-4 font-[var(--font-display)] text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{completed ? 'Deal New Table' : 'Reshuffle'}</span>
        </button>
      </div>
    </div>
  );
};
