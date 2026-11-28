import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Layers, Play, RotateCcw} from 'lucide-react';
import {EquippedCosmetics, PlayingCard} from '../types/club';
import {createDeck, formatRank, shuffleDeck, suitSymbol} from '../utils/cards';
import {soundEngine} from '../utils/sound';
import {PlayingCardView} from './PlayingCardView';

interface SpeedMatchGameProps {
  equipped: EquippedCosmetics;
  winsCount: number;
  onRoundComplete: (params: {
    chipsEarned: number;
    xpEarned: number;
    won: boolean;
    score: number;
    toastLabel: string;
  }) => void;
}

const DEALER_INTERVAL_MS = 2350;

function canPlayOnCenter(card: PlayingCard, center: PlayingCard): boolean {
  // Match Rank, Suit, or Ace Wild!
  return card.rank === center.rank || card.suit === center.suit || card.rank === 14;
}

export const SpeedMatchGame: React.FC<SpeedMatchGameProps> = ({
  equipped,
  winsCount,
  onRoundComplete,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [playerHand, setPlayerHand] = useState<PlayingCard[]>([]);
  const [dealerHand, setDealerHand] = useState<PlayingCard[]>([]);
  const [drawPile, setDrawPile] = useState<PlayingCard[]>([]);
  const [centerCard, setCenterCard] = useState<PlayingCard | null>(null);
  const [cardsPlayed, setCardsPlayed] = useState(0);
  const [dealerTickPct, setDealerTickPct] = useState(0);
  const [banner, setBanner] = useState(
    'Match the center card by Rank, Suit, or play any Ace as a Wild!'
  );
  const [resultInfo, setResultInfo] = useState<{
    won: boolean;
    chips: number;
    detail: string;
  } | null>(null);

  const playerHandRef = useRef(playerHand);
  const dealerHandRef = useRef(dealerHand);
  const drawPileRef = useRef(drawPile);
  const centerCardRef = useRef(centerCard);
  const cardsPlayedRef = useRef(cardsPlayed);
  const phaseRef = useRef(phase);

  playerHandRef.current = playerHand;
  dealerHandRef.current = dealerHand;
  drawPileRef.current = drawPile;
  centerCardRef.current = centerCard;
  cardsPlayedRef.current = cardsPlayed;
  phaseRef.current = phase;

  const concludeMatch = useCallback(
    (playerWon: boolean, dealerRemaining: number, playedByPlayer: number) => {
      if (phaseRef.current === 'ended') return;
      phaseRef.current = 'ended';
      setPhase('ended');

      if (playerWon) {
        const speedBonus = Math.min(5, dealerRemaining);
        const totalChips = 15 + speedBonus;
        soundEngine.playFanfare();
        setResultInfo({
          won: true,
          chips: totalChips,
          detail: `Round Win (+15) + Speed Bonus (+${speedBonus}) = +${totalChips} chips!`,
        });
        setBanner('You cleared your hand ahead of the Lounge Dealer!');
        onRoundComplete({
          chipsEarned: totalChips,
          xpEarned: 28,
          won: true,
          score: winsCount + 1,
          toastLabel: 'Speed Match Win',
        });
      } else {
        const consolation = Math.max(2, playedByPlayer * 2);
        soundEngine.playMiss();
        setResultInfo({
          won: false,
          chips: consolation,
          detail: `Dealer cleared first · Earned +${consolation} chips (${playedByPlayer} ${playedByPlayer === 1 ? 'card' : 'cards'} played × 2).`,
        });
        setBanner('Dealer beat you to the felt — you still collect chips for every card played!');
        onRoundComplete({
          chipsEarned: consolation,
          xpEarned: 14,
          won: false,
          score: winsCount,
          toastLabel: 'Speed Match Payout',
        });
      }
    },
    [onRoundComplete, winsCount]
  );

  const startMatch = useCallback(() => {
    soundEngine.playCardDeal();
    const deck = shuffleDeck(createDeck('speed'));
    const pHand = deck.slice(0, 7);
    const dHand = deck.slice(7, 14);
    const firstCenter = deck[14];
    const rest = deck.slice(15);

    setPlayerHand(pHand);
    setDealerHand(dHand);
    setCenterCard(firstCenter);
    setDrawPile(rest);
    setCardsPlayed(0);
    setDealerTickPct(0);
    setResultInfo(null);
    setBanner('Go! Tap a highlighted card matching Rank, Suit, or Ace Wild.');
    setPhase('playing');
  }, []);

  const replenishDeckIfEmpty = useCallback((pile: PlayingCard[]): PlayingCard[] => {
    if (pile.length > 0) return pile;
    return shuffleDeck(createDeck('speed-extra'));
  }, []);

  const handlePlayPlayerCard = useCallback(
    (card: PlayingCard) => {
      if (phaseRef.current !== 'playing' || !centerCardRef.current) return;
      if (!canPlayOnCenter(card, centerCardRef.current)) {
        soundEngine.playMiss();
        return;
      }

      soundEngine.playCardFlip();
      const nextHand = playerHandRef.current.filter((c) => c.id !== card.id);
      const nextPlayed = cardsPlayedRef.current + 1;

      setPlayerHand(nextHand);
      setCenterCard(card);
      setCardsPlayed(nextPlayed);
      setBanner(
        card.rank === 14
          ? `Wild Ace (${suitSymbol(card.suit)}) slammed! Keep rolling!`
          : `Played ${formatRank(card.rank)}${suitSymbol(card.suit)}!`
      );

      if (nextHand.length === 0) {
        concludeMatch(true, dealerHandRef.current.length, nextPlayed);
      }
    },
    [concludeMatch]
  );

  const handlePlayerDraw = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    soundEngine.playCardDeal();
    const activePile = replenishDeckIfEmpty(drawPileRef.current);
    const [drawn, ...rest] = activePile;

    // If player already has 10+ cards and still no playable card, flip a fresh center card too
    const nextHand = [...playerHandRef.current, drawn];
    if (
      centerCardRef.current &&
      !nextHand.some((c) => canPlayOnCenter(c, centerCardRef.current!)) &&
      rest.length > 0
    ) {
      const [freshCenter, ...restAfterCenter] = rest;
      setPlayerHand(nextHand);
      setCenterCard(freshCenter);
      setDrawPile(restAfterCenter);
      setBanner('Drew a card & flipped a fresh center card!');
    } else {
      setPlayerHand(nextHand);
      setDrawPile(rest);
      setBanner(`Drew ${formatRank(drawn.rank)}${suitSymbol(drawn.suit)}.`);
    }
  }, [replenishDeckIfEmpty]);

  // Dealer tempo loop (fair rhythm bar + automatic move)
  useEffect(() => {
    if (phase !== 'playing') return;
    let elapsed = 0;
    const stepMs = 100;

    const timer = window.setInterval(() => {
      if (phaseRef.current !== 'playing' || !centerCardRef.current) return;
      elapsed += stepMs;
      setDealerTickPct(Math.min(100, Math.round((elapsed / DEALER_INTERVAL_MS) * 100)));

      if (elapsed >= DEALER_INTERVAL_MS) {
        elapsed = 0;
        setDealerTickPct(0);

        const dHand = dealerHandRef.current;
        const center = centerCardRef.current;
        const playableIdx = dHand.findIndex((c) => canPlayOnCenter(c, center));

        if (playableIdx >= 0) {
          const playedCard = dHand[playableIdx];
          const remaining = dHand.filter((_, i) => i !== playableIdx);
          soundEngine.playCardFlip();
          setDealerHand(remaining);
          setCenterCard(playedCard);
          setBanner(
            `Dealer played ${formatRank(playedCard.rank)}${suitSymbol(playedCard.suit)}!`
          );

          if (remaining.length === 0) {
            concludeMatch(false, 0, cardsPlayedRef.current);
          }
        } else {
          // Dealer draws a card
          const pile = replenishDeckIfEmpty(drawPileRef.current);
          const [drawn, ...rest] = pile;
          setDealerHand([...dHand, drawn]);
          setDrawPile(rest);
          setBanner('Dealer had no match and drew from the stack!');
        }
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [phase, concludeMatch, replenishDeckIfEmpty]);

  // Keyboard shortcut: D to draw, Enter to start/restart
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'playing' && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handlePlayerDraw();
      } else if (phase !== 'playing' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startMatch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handlePlayerDraw, startMatch]);

  const hasValidMove =
    centerCard !== null && playerHand.some((c) => canPlayOnCenter(c, centerCard));

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col min-h-[calc(100dvh-4rem)] justify-between gap-4">
      {/* Top Bar */}
      <div className="rounded-2xl retro-lounge-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-[#E5A93B] text-[#1E1B18] border-2 border-[#1E1B18] px-2.5 py-0.5 font-[var(--font-mono)] font-bold text-xs">
            TABLE 02
          </span>
          <h1 className="font-[var(--font-display)] text-lg sm:text-xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
            Speed Match
          </h1>
        </div>

        <div className="flex items-center gap-4 font-[var(--font-mono)] text-xs sm:text-sm font-bold tabular-nums text-[#F6EFE2]">
          <span>
            Played: <strong className="text-[#7DF0A7] text-base">{cardsPlayed}</strong>
          </span>
          <span>
            Dealer: <strong className="text-[#F47B6A] text-base">{dealerHand.length}</strong>
          </span>
          <span className="hidden sm:inline text-[#F6EFE2]/75">Wins: {winsCount}</span>
        </div>
      </div>

      {/* Main Play Table */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-1">
        {phase === 'ready' ? (
          <div className="w-full max-w-md rounded-2xl retro-lounge-panel p-6 text-center space-y-4">
            <h2 className="font-[var(--font-display)] text-2xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
              Race the Lounge Dealer
            </h2>
            <p className="text-sm text-[#F6EFE2]/85 leading-relaxed">
              Both sides get 7 cards. Tap any card in your hand matching the center card&apos;s{' '}
              <strong className="text-[#FCE08B]">Rank</strong>,{' '}
              <strong className="text-[#FCE08B]">Suit</strong>, or any{' '}
              <strong className="text-[#FCE08B]">Ace (Wild)</strong>.
              Clear your hand first for <strong className="text-[#7DF0A7]">+15 chips</strong> plus a speed bonus — or earn{' '}
              <strong className="text-[#F5B93A]">+2 chips per card played</strong> even if the Dealer wins.
            </p>
            <button
              type="button"
              onClick={startMatch}
              className="w-full retro-btn bg-[#E5A93B] text-[#1E1B18] rounded-2xl py-3.5 px-6 font-[var(--font-display)] text-lg inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              <span>Deal Speed Match</span>
            </button>
          </div>
        ) : (
          <>
            {/* Dealer Hand + Tempo Bar */}
            <div className="w-full max-w-lg rounded-2xl retro-lounge-panel-sm px-4 py-3">
              <div className="flex items-center justify-between text-xs font-[var(--font-mono)] font-bold text-[#F6EFE2] mb-2">
                <span>
                  Lounge Dealer ({dealerHand.length}{' '}
                  {dealerHand.length === 1 ? 'card' : 'cards'} left)
                </span>
                <span className="text-[#F5B93A]">
                  {phase === 'playing' ? 'Next Dealer Play' : 'Round Over'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center -space-x-4 overflow-hidden py-0.5">
                  {dealerHand.slice(0, 8).map((c) => (
                    <div
                      key={c.id}
                      className="w-8 h-11 rounded-md border-2 border-[#1E1B18] bg-[#D95D39] shadow-[1px_1px_0_#1E1B18]"
                    />
                  ))}
                </div>
                <div className="w-32 sm:w-44 h-3 rounded-full bg-[#06181A] border-2 border-[#EAB64D]/65 overflow-hidden shrink-0">
                  <div
                    style={{width: `${dealerTickPct}%`}}
                    className="h-full bg-[#D95D39] transition-all duration-100"
                  />
                </div>
              </div>
            </div>

            {/* Center Pile & Draw Stack */}
            <div className="flex items-center justify-center gap-6 sm:gap-10 my-1">
              <div className="flex flex-col items-center gap-1.5">
                <span className="font-[var(--font-mono)] text-xs font-bold uppercase text-[#F6EFE2]/85">
                  Draw ({drawPile.length})
                </span>
                <PlayingCardView
                  faceDown
                  cardBack={equipped.cardBack}
                  size="md"
                  highlighted={phase === 'playing' && !hasValidMove}
                  onClick={phase === 'playing' ? handlePlayerDraw : undefined}
                  ariaLabel="Draw a card"
                />
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span className="font-[var(--font-mono)] text-xs font-bold uppercase text-[#E5A93B]">
                  Match Pile
                </span>
                {centerCard && (
                  <div key={centerCard.id} className="animate-card-pop">
                    <PlayingCardView
                      card={centerCard}
                      cardFace={equipped.cardFace}
                      size="lg"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Status / Result Banner */}
            <div
              className={`w-full max-w-lg rounded-2xl px-4 py-2.5 text-center text-xs sm:text-sm font-bold ${
                resultInfo
                  ? resultInfo.won
                    ? 'bg-[#3E8A63] text-[#F6EFE2] retro-panel-sm'
                    : 'bg-[#E5A93B] text-[#1E1B18] retro-panel-sm'
                  : 'retro-lounge-panel-sm text-[#F6EFE2]'
              }`}
            >
              {resultInfo ? resultInfo.detail : banner}
            </div>
          </>
        )}
      </div>

      {/* Bottom Thumb Zone: Player Hand + Draw / Restart */}
      {phase !== 'ready' && (
        <div className="shrink-0 w-full max-w-2xl mx-auto space-y-2.5 pb-2">
          {phase === 'playing' ? (
            <>
              <div className="bg-[#0E3538]/85 rounded-2xl border-[2.5px] border-[#1E1B18] p-2.5 sm:p-3">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                  {playerHand.map((card) => {
                    const playable =
                      centerCard !== null && canPlayOnCenter(card, centerCard);
                    return (
                      <PlayingCardView
                        key={card.id}
                        card={card}
                        cardFace={equipped.cardFace}
                        size="sm"
                        highlighted={playable}
                        dimmed={!playable}
                        onClick={() => handlePlayPlayerCard(card)}
                      />
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlayerDraw}
                className={`w-full retro-btn rounded-2xl py-3 px-4 font-[var(--font-display)] text-sm sm:text-base inline-flex items-center justify-center gap-2 ${
                  !hasValidMove
                    ? 'bg-[#E5A93B] text-[#1E1B18]'
                    : 'bg-[#F6EFE2] text-[#1E1B18]'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>
                  {!hasValidMove ? 'No Match · Tap to Draw (D)' : 'Draw Extra Card (D)'}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startMatch}
              className="w-full retro-btn bg-[#E5A93B] text-[#1E1B18] rounded-2xl py-4 px-6 font-[var(--font-display)] text-base sm:text-lg inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Speed Match Again</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
