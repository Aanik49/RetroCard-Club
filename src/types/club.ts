export type GameId = 'hilo' | 'speed' | 'peek' | 'poker';

export type ScreenId = 'title' | 'hub' | 'hilo' | 'speed' | 'peek' | 'poker' | 'shop';

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11=J, 12=Q, 13=K, 14=A

export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type CosmeticCategory = 'cardBack' | 'tableFelt' | 'cardFace' | 'chipSkin';

export type CardBackId =
  | 'classic-weave'
  | 'sunburst-70s'
  | 'mod-geo'
  | 'halftone-groove'
  | 'holiday-holly'
  | 'disco-diamond';

export type TableFeltId =
  | 'deep-teal'
  | 'lounge-green'
  | 'midnight-navy'
  | 'velvet-burgundy'
  | 'smoked-charcoal'
  | 'mustard-olive';

export type CardFaceId =
  | 'classic-lounge'
  | 'large-print'
  | 'four-color'
  | 'vintage-serif'
  | 'bold-block';

export type ChipSkinId =
  | 'classic-clay'
  | 'mustard-gold'
  | 'burnt-sunset'
  | 'checkered-lounge'
  | 'holiday-ribbon';

export interface CosmeticItem {
  id: string;
  category: CosmeticCategory;
  name: string;
  description: string;
  price: number;
  tier: 1 | 2 | 3 | 4;
  unlockHouseLevel: number;
  // Optional visual palette hints
  primaryColor?: string;
  secondaryColor?: string;
  railColor?: string;
}

export interface EquippedCosmetics {
  cardBack: CardBackId;
  tableFelt: TableFeltId;
  cardFace: CardFaceId;
  chipSkin: ChipSkinId;
}

export interface TableProgress {
  xp: number;
  roundsPlayed: number;
  wins: number;
  bestScore: number;
}

export interface DailyProgress {
  lastLoginClaimDate: string | null;
  loginStreak: number;
  challengeDate: string;
  gamesPlayedToday: GameId[];
  challengeClaimed: boolean;
}

export type ProfileAvatarId =
  | 'classic-regular'
  | 'lounge-gentleman'
  | 'jazz-diva'
  | 'card-shark'
  | 'lucky-grandma'
  | 'velvet-ace'
  | 'lounge-cat'
  | 'classic-dealer';

export interface PlayerProfile {
  name: string;
  avatarId: ProfileAvatarId;
}

export interface ClubState {
  profile: PlayerProfile;
  chips: number;
  lifetimeChips: number;
  ownedCosmetics: string[];
  equipped: EquippedCosmetics;
  tables: Record<GameId, TableProgress>;
  daily: DailyProgress;
  muted: boolean;
}

export interface ChipToast {
  id: number;
  amount: number;
  label: string;
}
