import {PlayingCard, Rank, Suit} from '../types/club';

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function formatRank(rank: Rank): string {
  switch (rank) {
    case 11:
      return 'J';
    case 12:
      return 'Q';
    case 13:
      return 'K';
    case 14:
      return 'A';
    default:
      return String(rank);
  }
}

export function suitSymbol(suit: Suit): string {
  switch (suit) {
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
  }
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function createDeck(prefix = 'deck'): PlayingCard[] {
  const cards: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({
        id: `${prefix}-${suit}-${rank}-${Math.random().toString(36).slice(2, 7)}`,
        suit,
        rank,
      });
    }
  }
  return cards;
}

export function shuffleDeck<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface PokerEvaluation {
  category: number; // 0 = High Card ... 9 = Royal Flush
  name: string;
  payout: number;
  tiebreakers: number[];
  scoringIndices: number[];
}

export const POKER_PAYOUT_TABLE: {name: string; payout: number; note: string}[] = [
  {name: 'Royal Flush', payout: 200, note: 'A-K-Q-J-10 suited'},
  {name: 'Straight Flush', payout: 120, note: '5 in sequence, same suit'},
  {name: 'Four of a Kind', payout: 80, note: '4 matching ranks'},
  {name: 'Full House', payout: 45, note: '3 of a kind + pair'},
  {name: 'Flush', payout: 30, note: 'Any 5 of same suit'},
  {name: 'Straight', payout: 22, note: '5 cards in sequence'},
  {name: 'Three of a Kind', payout: 14, note: '3 matching ranks'},
  {name: 'Two Pair', payout: 9, note: '2 different pairs'},
  {name: 'Jacks or Better', payout: 5, note: 'Pair of J, Q, K, or A'},
  {name: 'Low Pair', payout: 3, note: 'Pair of 2s through 10s'},
];

export function evaluatePokerHand(cards: PlayingCard[]): PokerEvaluation {
  if (cards.length !== 5) {
    return {category: 0, name: 'High Card', payout: 0, tiebreakers: [], scoringIndices: []};
  }

  const ranks = cards.map((c) => c.rank);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);

  const counts = new Map<number, number[]>();
  ranks.forEach((r, idx) => {
    const arr = counts.get(r) ?? [];
    arr.push(idx);
    counts.set(r, arr);
  });

  // Sort groups by group size desc, then rank desc
  const groups = Array.from(counts.entries()).sort((a, b) => {
    if (b[1].length !== a[1].length) return b[1].length - a[1].length;
    return b[0] - a[0];
  });

  const uniqueRanksDesc = Array.from(counts.keys()).sort((a, b) => b - a);

  let isStraight = false;
  let straightHigh = 0;
  if (uniqueRanksDesc.length === 5) {
    if (uniqueRanksDesc[0] - uniqueRanksDesc[4] === 4) {
      isStraight = true;
      straightHigh = uniqueRanksDesc[0];
    } else if (
      uniqueRanksDesc[0] === 14 &&
      uniqueRanksDesc[1] === 5 &&
      uniqueRanksDesc[2] === 4 &&
      uniqueRanksDesc[3] === 3 &&
      uniqueRanksDesc[4] === 2
    ) {
      isStraight = true;
      straightHigh = 5; // Wheel A-2-3-4-5
    }
  }

  const allIdx = [0, 1, 2, 3, 4];

  if (isFlush && isStraight && straightHigh === 14) {
    return {
      category: 9,
      name: 'Royal Flush',
      payout: 200,
      tiebreakers: [14],
      scoringIndices: allIdx,
    };
  }
  if (isFlush && isStraight) {
    return {
      category: 8,
      name: 'Straight Flush',
      payout: 120,
      tiebreakers: [straightHigh],
      scoringIndices: allIdx,
    };
  }
  if (groups[0][1].length === 4) {
    return {
      category: 7,
      name: 'Four of a Kind',
      payout: 80,
      tiebreakers: [groups[0][0], groups[1][0]],
      scoringIndices: groups[0][1],
    };
  }
  if (groups[0][1].length === 3 && groups[1][1].length === 2) {
    return {
      category: 6,
      name: 'Full House',
      payout: 45,
      tiebreakers: [groups[0][0], groups[1][0]],
      scoringIndices: allIdx,
    };
  }
  if (isFlush) {
    return {
      category: 5,
      name: 'Flush',
      payout: 30,
      tiebreakers: uniqueRanksDesc,
      scoringIndices: allIdx,
    };
  }
  if (isStraight) {
    return {
      category: 4,
      name: 'Straight',
      payout: 22,
      tiebreakers: [straightHigh],
      scoringIndices: allIdx,
    };
  }
  if (groups[0][1].length === 3) {
    return {
      category: 3,
      name: 'Three of a Kind',
      payout: 14,
      tiebreakers: [groups[0][0], ...groups.slice(1).map((g) => g[0])],
      scoringIndices: groups[0][1],
    };
  }
  if (groups[0][1].length === 2 && groups[1][1].length === 2) {
    return {
      category: 2,
      name: 'Two Pair',
      payout: 9,
      tiebreakers: [groups[0][0], groups[1][0], groups[2][0]],
      scoringIndices: [...groups[0][1], ...groups[1][1]],
    };
  }
  if (groups[0][1].length === 2) {
    const pairRank = groups[0][0];
    const isJacksOrBetter = pairRank >= 11;
    return {
      category: 1,
      name: isJacksOrBetter ? 'Jacks or Better' : 'Low Pair',
      payout: isJacksOrBetter ? 5 : 3,
      tiebreakers: [pairRank, ...groups.slice(1).map((g) => g[0])],
      scoringIndices: groups[0][1],
    };
  }

  return {
    category: 0,
    name: `High Card (${formatRank(uniqueRanksDesc[0] as Rank)})`,
    payout: 0,
    tiebreakers: uniqueRanksDesc,
    scoringIndices: [cards.findIndex((c) => c.rank === uniqueRanksDesc[0])],
  };
}

/** Returns 1 if a > b, -1 if a < b, 0 if tie */
export function comparePokerHands(a: PokerEvaluation, b: PokerEvaluation): number {
  if (a.category !== b.category) return a.category > b.category ? 1 : -1;
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i += 1) {
    const av = a.tiebreakers[i] ?? 0;
    const bv = b.tiebreakers[i] ?? 0;
    if (av !== bv) return av > bv ? 1 : -1;
  }
  return 0;
}

/** Smart lounge dealer AI hold selector for Lucky Draw Poker */
export function chooseDealerHolds(cards: PlayingCard[]): boolean[] {
  const ev = evaluatePokerHand(cards);
  if (ev.category >= 4) {
    // Keep straight, flush, full house, four of a kind, etc.
    return [true, true, true, true, true];
  }
  if (ev.category >= 1) {
    // Hold scoring pair / two pair / trips
    return cards.map((_, idx) => ev.scoringIndices.includes(idx));
  }
  // Check for 4-card flush draw
  const suitGroups = new Map<Suit, number[]>();
  cards.forEach((c, idx) => {
    const list = suitGroups.get(c.suit) ?? [];
    list.push(idx);
    suitGroups.set(c.suit, list);
  });
  for (const [, indices] of suitGroups.entries()) {
    if (indices.length === 4) {
      return cards.map((_, idx) => indices.includes(idx));
    }
  }
  // Otherwise keep top two high cards >= J
  const holds = [false, false, false, false, false];
  cards.forEach((c, idx) => {
    if (c.rank >= 12) holds[idx] = true;
  });
  return holds;
}
