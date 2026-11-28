import {CosmeticItem, GameId, TableFeltId} from '../types/club';

export interface GameTableMeta {
  id: GameId;
  title: string;
  shortTitle: string;
  tagline: string;
  accentColor: string;
  accentText: string;
  payoutSummary: string;
  bestLabel: string;
  tableNumber: string;
}

export const GAME_TABLES: GameTableMeta[] = [
  {
    id: 'hilo',
    title: 'Higher or Lower Streak',
    shortTitle: 'Hi-Lo',
    tagline: 'Guess. Streak. Win.',
    accentColor: '#D95D39',
    accentText: '#F6EFE2',
    payoutSummary: '1 chip/guess · +5/+15/+40 at 5/10/20 streak',
    bestLabel: 'Best Streak',
    tableNumber: 'TABLE 01',
  },
  {
    id: 'speed',
    title: 'Speed Match',
    shortTitle: 'Speed',
    tagline: 'Be Fast. Win Chips.',
    accentColor: '#E5A93B',
    accentText: '#1E1B18',
    payoutSummary: '+15 win (+5 speed) · +2 per card even on loss',
    bestLabel: 'Wins',
    tableNumber: 'TABLE 02',
  },
  {
    id: 'peek',
    title: 'Pair Peek',
    shortTitle: 'Peek',
    tagline: 'Find Pairs. Earn Chips.',
    accentColor: '#257C82',
    accentText: '#F6EFE2',
    payoutSummary: '+2 per pair · +10 under move or time target',
    bestLabel: 'Best Moves',
    tableNumber: 'TABLE 03',
  },
  {
    id: 'poker',
    title: 'Lucky Draw Poker',
    shortTitle: 'Poker',
    tagline: 'Make the Best Hand.',
    accentColor: '#B9382C',
    accentText: '#F6EFE2',
    payoutSummary: 'Hand rank up to 200 chips · +5 House win bonus',
    bestLabel: 'Best Hand',
    tableNumber: 'TABLE 04',
  },
];

export const TABLE_FELT_THEMES: Record<
  TableFeltId,
  {bg: string; bgDark: string; rail: string; accentBorder: string; label: string}
> = {
  'deep-teal': {
    bg: '#144B4F',
    bgDark: '#0E3538',
    rail: '#533221',
    accentBorder: '#1D6368',
    label: 'Deep Teal',
  },
  'lounge-green': {
    bg: '#1F563A',
    bgDark: '#143C28',
    rail: '#5A3520',
    accentBorder: '#2C724E',
    label: 'Lounge Green',
  },
  'midnight-navy': {
    bg: '#1A3152',
    bgDark: '#112138',
    rail: '#4D3324',
    accentBorder: '#274775',
    label: 'Midnight Navy',
  },
  'velvet-burgundy': {
    bg: '#66242E',
    bgDark: '#471820',
    rail: '#3D2418',
    accentBorder: '#873340',
    label: 'Velvet Burgundy',
  },
  'smoked-charcoal': {
    bg: '#2D3134',
    bgDark: '#1E2124',
    rail: '#593A27',
    accentBorder: '#43494E',
    label: 'Smoked Charcoal',
  },
  'mustard-olive': {
    bg: '#4E5423',
    bgDark: '#363A17',
    rail: '#522F1E',
    accentBorder: '#6B7233',
    label: 'Retro Olive',
  },
};

export const COSMETIC_CATALOG: CosmeticItem[] = [
  // Card Backs
  {
    id: 'classic-weave',
    category: 'cardBack',
    name: 'Club Weave',
    description: 'Signature burnt-orange crosshatch back from the house drawer.',
    price: 0,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#D95D39',
    secondaryColor: '#F6EFE2',
  },
  {
    id: 'sunburst-70s',
    category: 'cardBack',
    name: '70s Sunburst',
    description: 'Warm mustard and burnt-orange radiating rays with bold ink trim.',
    price: 45,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#E5A93B',
    secondaryColor: '#D95D39',
  },
  {
    id: 'mod-geo',
    category: 'cardBack',
    name: 'Mod Geometric',
    description: 'Interlocking mid-century arches in teal, cream, and ochre.',
    price: 75,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#144B4F',
    secondaryColor: '#E5A93B',
  },
  {
    id: 'halftone-groove',
    category: 'cardBack',
    name: 'Halftone Groove',
    description: 'Print-shop Ben-Day dot chevrons in brick red and warm cream.',
    price: 115,
    tier: 2,
    unlockHouseLevel: 2,
    primaryColor: '#B9382C',
    secondaryColor: '#E5A93B',
  },
  {
    id: 'holiday-holly',
    category: 'cardBack',
    name: 'Holiday Lounge',
    description: 'Festive muted-green pine plaid with crimson berry corners.',
    price: 165,
    tier: 3,
    unlockHouseLevel: 4,
    primaryColor: '#2E6A4C',
    secondaryColor: '#B9382C',
  },
  {
    id: 'disco-diamond',
    category: 'cardBack',
    name: '1978 Diamond Back',
    description: 'High-contrast vintage diamond lattice with mustard club seal.',
    price: 230,
    tier: 4,
    unlockHouseLevel: 6,
    primaryColor: '#1E1B18',
    secondaryColor: '#E5A93B',
  },

  // Table Felt Colors
  {
    id: 'deep-teal',
    category: 'tableFelt',
    name: 'Deep Teal Felt',
    description: 'Our warm original 1974 neighborhood lounge cloth.',
    price: 0,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#144B4F',
    secondaryColor: '#0E3538',
  },
  {
    id: 'lounge-green',
    category: 'tableFelt',
    name: 'Parlor Green',
    description: 'Classic muted green baize worn smooth by Friday regulars.',
    price: 55,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#1F563A',
    secondaryColor: '#143C28',
  },
  {
    id: 'midnight-navy',
    category: 'tableFelt',
    name: 'Midnight Navy',
    description: 'Late-night supper club navy felt with rich contrast.',
    price: 95,
    tier: 2,
    unlockHouseLevel: 2,
    primaryColor: '#1A3152',
    secondaryColor: '#112138',
  },
  {
    id: 'velvet-burgundy',
    category: 'tableFelt',
    name: 'Velvet Burgundy',
    description: 'Warm mahogany-red wool cloth straight out of the back room.',
    price: 135,
    tier: 2,
    unlockHouseLevel: 2,
    primaryColor: '#66242E',
    secondaryColor: '#471820',
  },
  {
    id: 'smoked-charcoal',
    category: 'tableFelt',
    name: 'Smoked Charcoal',
    description: 'Clean slate-charcoal table cover that makes cream cards pop.',
    price: 180,
    tier: 3,
    unlockHouseLevel: 4,
    primaryColor: '#2D3134',
    secondaryColor: '#1E2124',
  },
  {
    id: 'mustard-olive',
    category: 'tableFelt',
    name: 'Retro Olive',
    description: 'Authentic avocado-olive 70s rec-room table felt.',
    price: 220,
    tier: 4,
    unlockHouseLevel: 6,
    primaryColor: '#4E5423',
    secondaryColor: '#363A17',
  },

  // Card Faces
  {
    id: 'classic-lounge',
    category: 'cardFace',
    name: 'Classic Lounge',
    description: 'Crisp dark ink and brick-red suits on warm cream stock.',
    price: 0,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#F6EFE2',
    secondaryColor: '#1E1B18',
  },
  {
    id: 'large-print',
    category: 'cardFace',
    name: 'Large-Print Club',
    description: 'Jumbo corner numerals and high-contrast suits built for easy reading.',
    price: 40,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#FAF5EA',
    secondaryColor: '#1E1B18',
  },
  {
    id: 'four-color',
    category: 'cardFace',
    name: 'Four-Color Deck',
    description: 'Ink Spades, Brick Hearts, Teal Diamonds, and Green Clubs.',
    price: 90,
    tier: 2,
    unlockHouseLevel: 2,
    primaryColor: '#F6EFE2',
    secondaryColor: '#257C82',
  },
  {
    id: 'vintage-serif',
    category: 'cardFace',
    name: 'Heirloom Print',
    description: 'Aged parchment tint with double-ruled inner card frames.',
    price: 145,
    tier: 3,
    unlockHouseLevel: 4,
    primaryColor: '#EFE4CE',
    secondaryColor: '#533221',
  },
  {
    id: 'bold-block',
    category: 'cardFace',
    name: 'Chunky Arcade',
    description: 'Display-stamped Bungee ranks for maximum retro punch.',
    price: 195,
    tier: 4,
    unlockHouseLevel: 6,
    primaryColor: '#F6EFE2',
    secondaryColor: '#D95D39',
  },

  // Chip Skins
  {
    id: 'classic-clay',
    category: 'chipSkin',
    name: 'Classic Clay',
    description: 'Mustard yellow and burnt orange striped house clay chips.',
    price: 0,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#E5A93B',
    secondaryColor: '#D95D39',
  },
  {
    id: 'mustard-gold',
    category: 'chipSkin',
    name: 'Brass Token',
    description: 'Warm solid mustard-brass tokens stamped for club regulars.',
    price: 60,
    tier: 1,
    unlockHouseLevel: 1,
    primaryColor: '#EAB308',
    secondaryColor: '#1E1B18',
  },
  {
    id: 'burnt-sunset',
    category: 'chipSkin',
    name: 'Burnt Sunset',
    description: 'Deep burnt-orange lounge chips with cream edge stripes.',
    price: 105,
    tier: 2,
    unlockHouseLevel: 2,
    primaryColor: '#D95D39',
    secondaryColor: '#F6EFE2',
  },
  {
    id: 'checkered-lounge',
    category: 'chipSkin',
    name: 'Teal Checker',
    description: 'Deep teal & cream alternating edge chips with crisp black ring.',
    price: 155,
    tier: 3,
    unlockHouseLevel: 4,
    primaryColor: '#144B4F',
    secondaryColor: '#E5A93B',
  },
  {
    id: 'holiday-ribbon',
    category: 'chipSkin',
    name: 'Festive Mint',
    description: 'Muted pine green chips banded in brick red and warm cream.',
    price: 210,
    tier: 4,
    unlockHouseLevel: 6,
    primaryColor: '#3E8A63',
    secondaryColor: '#B9382C',
  },
];

export interface HouseRankInfo {
  level: number;
  title: string;
  tierUnlocked: 1 | 2 | 3 | 4;
  progressPct: number;
  pointsCurrent: number;
  pointsNext: number;
  allTablesBonus: number;
}

const RANK_TITLES = [
  'Rookie I',
  'Rookie II',
  'Regular I',
  'Regular II',
  'Lounge Shark',
  'Velvet VIP',
  'Floor Boss',
  'Lounge Legend',
];

export function getTableLevelFromXp(xp: number): {
  level: number;
  currentXp: number;
  nextXp: number;
  pct: number;
} {
  // Smooth curve: Lv1 -> Lv2 takes 40 XP, Lv2 -> Lv3 takes 65 XP, etc.
  let level = 1;
  let remaining = xp;
  let threshold = 40;
  while (remaining >= threshold && level < 25) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(40 + (level - 1) * 28);
  }
  return {
    level,
    currentXp: remaining,
    nextXp: threshold,
    pct: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}

/**
 * House Rank blends total XP across all four tables PLUS a strong All-Four-Tables
 * balance bonus (based on your lowest table level) so trying every game accelerates rank!
 */
export function computeHouseRank(
  tables: Record<GameId, {xp: number; roundsPlayed: number}>
): HouseRankInfo {
  const ids: GameId[] = ['hilo', 'speed', 'peek', 'poker'];
  const levels = ids.map((id) => getTableLevelFromXp(tables[id].xp).level);
  const minTableLevel = Math.min(...levels);
  const distinctPlayed = ids.filter((id) => tables[id].roundsPlayed > 0).length;
  const totalXp = ids.reduce((acc, id) => acc + tables[id].xp, 0);

  // Balance bonus: playing multiple tables & raising your lowest table grants bonus House Points
  const allTablesBonus = distinctPlayed * 25 + (minTableLevel - 1) * 75;
  const housePoints = totalXp + allTablesBonus;

  let level = 1;
  let remaining = housePoints;
  let threshold = 110;
  while (remaining >= threshold && level < 20) {
    remaining -= threshold;
    level += 1;
    threshold = 110 + (level - 1) * 70;
  }

  let tierUnlocked: 1 | 2 | 3 | 4 = 1;
  if (level >= 6) tierUnlocked = 4;
  else if (level >= 4) tierUnlocked = 3;
  else if (level >= 2) tierUnlocked = 2;

  const title = RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)];

  return {
    level,
    title,
    tierUnlocked,
    progressPct: Math.min(100, Math.round((remaining / threshold) * 100)),
    pointsCurrent: remaining,
    pointsNext: threshold,
    allTablesBonus,
  };
}

export const SHOP_TIERS: {tier: 1 | 2 | 3 | 4; label: string; unlockLevel: number}[] = [
  {tier: 1, label: 'Tier 1 · House Basics', unlockLevel: 1},
  {tier: 2, label: 'Tier 2 · Regulars Reserve', unlockLevel: 2},
  {tier: 3, label: 'Tier 3 · Back-Room Collection', unlockLevel: 4},
  {tier: 4, label: 'Tier 4 · Proprietor Exclusives', unlockLevel: 6},
];
