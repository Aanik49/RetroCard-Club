import {useCallback, useEffect, useRef, useState} from 'react';
import {COSMETIC_CATALOG, GAME_TABLES, computeHouseRank} from '../data/catalog';
import {HighScoreCelebration} from '../components/RetroConfetti';
import {PROFILE_AVATARS} from '../data/avatars';
import {
  CardBackId,
  CardFaceId,
  ChipSkinId,
  ChipToast,
  ClubState,
  CosmeticCategory,
  GameId,
  PlayerProfile,
  ProfileAvatarId,
  TableFeltId,
} from '../types/club';
import {soundEngine} from '../utils/sound';

function formatHighScoreText(game: GameId, score: number): string {
  switch (game) {
    case 'hilo':
      return `${score}-Card Streak`;
    case 'speed':
      return `${score} ${score === 1 ? 'Win' : 'Wins'}`;
    case 'peek':
      return `${score} ${score === 1 ? 'Move' : 'Moves'}`;
    case 'poker':
      return `+${score} Chips`;
  }
}

const STORAGE_KEY = 'retro-card-club-state-v1';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createDefaultState(): ClubState {
  return {
    profile: {
      name: 'Club Regular',
      avatarId: 'classic-regular',
    },
    chips: 40,
    lifetimeChips: 40,
    ownedCosmetics: ['classic-weave', 'deep-teal', 'classic-lounge', 'classic-clay'],
    equipped: {
      cardBack: 'classic-weave',
      tableFelt: 'deep-teal',
      cardFace: 'classic-lounge',
      chipSkin: 'classic-clay',
    },
    tables: {
      hilo: {xp: 0, roundsPlayed: 0, wins: 0, bestScore: 0},
      speed: {xp: 0, roundsPlayed: 0, wins: 0, bestScore: 0},
      peek: {xp: 0, roundsPlayed: 0, wins: 0, bestScore: 0},
      poker: {xp: 0, roundsPlayed: 0, wins: 0, bestScore: 0},
    },
    daily: {
      lastLoginClaimDate: null,
      loginStreak: 0,
      challengeDate: getTodayKey(),
      gamesPlayedToday: [],
      challengeClaimed: false,
    },
    muted: false,
  };
}

function loadState(): ClubState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ClubState>;
    const today = getTodayKey();
    const dailyRaw = parsed.daily;
    const daily =
      dailyRaw && dailyRaw.challengeDate === today
        ? {
            lastLoginClaimDate: dailyRaw.lastLoginClaimDate ?? null,
            loginStreak: dailyRaw.loginStreak ?? 0,
            challengeDate: today,
            gamesPlayedToday: Array.isArray(dailyRaw.gamesPlayedToday)
              ? dailyRaw.gamesPlayedToday
              : [],
            challengeClaimed: Boolean(dailyRaw.challengeClaimed),
          }
        : {
            lastLoginClaimDate: dailyRaw?.lastLoginClaimDate ?? null,
            loginStreak: dailyRaw?.loginStreak ?? 0,
            challengeDate: today,
            gamesPlayedToday: [],
            challengeClaimed: false,
          };

    const validAvatarIds = new Set<ProfileAvatarId>(PROFILE_AVATARS.map((a) => a.id));
    const parsedAvatar = parsed.profile?.avatarId;
    const parsedName =
      typeof parsed.profile?.name === 'string' && parsed.profile.name.trim().length > 0
        ? parsed.profile.name.trim().slice(0, 24)
        : fallback.profile.name;

    return {
      profile: {
        name: parsedName,
        avatarId:
          parsedAvatar && validAvatarIds.has(parsedAvatar)
            ? parsedAvatar
            : fallback.profile.avatarId,
      },
      chips: typeof parsed.chips === 'number' ? parsed.chips : fallback.chips,
      lifetimeChips:
        typeof parsed.lifetimeChips === 'number' ? parsed.lifetimeChips : fallback.lifetimeChips,
      ownedCosmetics: Array.isArray(parsed.ownedCosmetics)
        ? Array.from(new Set([...fallback.ownedCosmetics, ...parsed.ownedCosmetics]))
        : fallback.ownedCosmetics,
      equipped: {
        cardBack: parsed.equipped?.cardBack ?? fallback.equipped.cardBack,
        tableFelt: parsed.equipped?.tableFelt ?? fallback.equipped.tableFelt,
        cardFace: parsed.equipped?.cardFace ?? fallback.equipped.cardFace,
        chipSkin: parsed.equipped?.chipSkin ?? fallback.equipped.chipSkin,
      },
      tables: {
        hilo: {...fallback.tables.hilo, ...parsed.tables?.hilo},
        speed: {...fallback.tables.speed, ...parsed.tables?.speed},
        peek: {...fallback.tables.peek, ...parsed.tables?.peek},
        poker: {...fallback.tables.poker, ...parsed.tables?.poker},
      },
      daily,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return fallback;
  }
}

export function useClubState() {
  const [state, setState] = useState<ClubState>(loadState);
  const [toasts, setToasts] = useState<ChipToast[]>([]);
  const [highScoreCelebration, setHighScoreCelebration] =
    useState<HighScoreCelebration | null>(null);
  const toastIdRef = useRef(1);
  const celebrationIdRef = useRef(1);
  const tablesRef = useRef(state.tables);
  tablesRef.current = state.tables;

  useEffect(() => {
    soundEngine.muted = state.muted;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback((amount: number, label: string) => {
    if (amount === 0) return;
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), {id, amount, label}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1500);
  }, []);

  const awardChips = useCallback(
    (amount: number, label = 'Chips Won') => {
      if (amount <= 0) return;
      setState((prev) => ({
        ...prev,
        chips: prev.chips + amount,
        lifetimeChips: prev.lifetimeChips + amount,
      }));
      pushToast(amount, label);
      soundEngine.playChipClink(amount >= 25 ? 4 : amount >= 10 ? 3 : 2);
    },
    [pushToast]
  );

  const clearHighScoreCelebration = useCallback((id: number) => {
    setHighScoreCelebration((prev) => (prev && prev.id === id ? null : prev));
  }, []);

  const recordRoundResult = useCallback(
    (params: {
      game: GameId;
      chipsEarned: number;
      xpEarned: number;
      won: boolean;
      score?: number;
      lowerIsBetter?: boolean;
      toastLabel?: string;
    }) => {
      const {game, chipsEarned, xpEarned, won, score, lowerIsBetter, toastLabel} = params;
      const today = getTodayKey();

      const prevBest = tablesRef.current[game].bestScore;
      const isNewHighScore =
        typeof score === 'number' &&
        score > 0 &&
        (lowerIsBetter ? prevBest === 0 || score < prevBest : score > prevBest);

      if (isNewHighScore && typeof score === 'number') {
        tablesRef.current = {
          ...tablesRef.current,
          [game]: {
            ...tablesRef.current[game],
            bestScore: score,
          },
        };
      }

      setState((prev) => {
        const currentTable = prev.tables[game];
        let nextBest = currentTable.bestScore;
        if (typeof score === 'number' && score > 0) {
          if (lowerIsBetter) {
            nextBest = nextBest === 0 ? score : Math.min(nextBest, score);
          } else {
            nextBest = Math.max(nextBest, score);
          }
        }

        const gamesToday =
          prev.daily.challengeDate === today ? prev.daily.gamesPlayedToday : [];
        const updatedGamesToday = gamesToday.includes(game)
          ? gamesToday
          : [...gamesToday, game];

        return {
          ...prev,
          chips: prev.chips + Math.max(0, chipsEarned),
          lifetimeChips: prev.lifetimeChips + Math.max(0, chipsEarned),
          tables: {
            ...prev.tables,
            [game]: {
              xp: currentTable.xp + Math.max(5, xpEarned),
              roundsPlayed: currentTable.roundsPlayed + 1,
              wins: currentTable.wins + (won ? 1 : 0),
              bestScore: nextBest,
            },
          },
          daily: {
            ...prev.daily,
            challengeDate: today,
            gamesPlayedToday: updatedGamesToday,
            challengeClaimed:
              prev.daily.challengeDate === today ? prev.daily.challengeClaimed : false,
          },
        };
      });

      if (isNewHighScore && typeof score === 'number') {
        const tableMeta = GAME_TABLES.find((t) => t.id === game);
        const id = celebrationIdRef.current++;
        setHighScoreCelebration({
          id,
          game,
          gameTitle: tableMeta?.title ?? 'Retro Card Club',
          scoreText: formatHighScoreText(game, score),
        });
        soundEngine.playHighScoreFanfare();
      }

      if (chipsEarned > 0) {
        pushToast(chipsEarned, toastLabel ?? 'Table Payout');
        if (!isNewHighScore) {
          soundEngine.playChipClink(chipsEarned >= 30 ? 5 : chipsEarned >= 12 ? 3 : 2);
        }
      }
    },
    [pushToast]
  );

  const todayKey = getTodayKey();
  const canClaimDailyLogin = state.daily.lastLoginClaimDate !== todayKey;
  const dailyLoginReward = (() => {
    const yesterday = getYesterdayKey();
    const nextStreak =
      state.daily.lastLoginClaimDate === yesterday
        ? Math.min(state.daily.loginStreak + 1, 6)
        : 1;
    return 25 + (nextStreak - 1) * 5; // 25 up to 50 chips
  })();

  const claimDailyLogin = useCallback(() => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    let awarded = 0;

    setState((prev) => {
      if (prev.daily.lastLoginClaimDate === today) return prev;
      const nextStreak =
        prev.daily.lastLoginClaimDate === yesterday ? prev.daily.loginStreak + 1 : 1;
      const payout = 25 + Math.min(nextStreak - 1, 5) * 5;
      awarded = payout;
      return {
        ...prev,
        chips: prev.chips + payout,
        lifetimeChips: prev.lifetimeChips + payout,
        daily: {
          ...prev.daily,
          lastLoginClaimDate: today,
          loginStreak: nextStreak,
        },
      };
    });

    if (awarded > 0) {
      pushToast(awarded, 'Daily Login Bonus');
      soundEngine.playFanfare();
    }
  }, [pushToast]);

  const dailyChallengeReady =
    state.daily.challengeDate === todayKey &&
    state.daily.gamesPlayedToday.length >= 2 &&
    !state.daily.challengeClaimed;

  const claimDailyChallenge = useCallback(() => {
    const today = getTodayKey();
    const reward = 60;
    let claimed = false;

    setState((prev) => {
      if (
        prev.daily.challengeDate !== today ||
        prev.daily.gamesPlayedToday.length < 2 ||
        prev.daily.challengeClaimed
      ) {
        return prev;
      }
      claimed = true;
      return {
        ...prev,
        chips: prev.chips + reward,
        lifetimeChips: prev.lifetimeChips + reward,
        daily: {
          ...prev.daily,
          challengeClaimed: true,
        },
      };
    });

    if (claimed) {
      pushToast(reward, 'Daily Table Challenge');
      soundEngine.playFanfare();
    }
  }, [pushToast]);

  const houseRank = computeHouseRank(state.tables);

  const buyOrEquipCosmetic = useCallback(
    (itemId: string): {ok: boolean; message: string} => {
      const item = COSMETIC_CATALOG.find((c) => c.id === itemId);
      if (!item) return {ok: false, message: 'Item not found'};

      const alreadyOwned = state.ownedCosmetics.includes(item.id);
      if (alreadyOwned) {
        soundEngine.playClick();
        setState((prev) => ({
          ...prev,
          equipped: applyCosmetic(prev.equipped, item.category, item.id),
        }));
        return {ok: true, message: `Equipped ${item.name}`};
      }

      if (houseRank.level < item.unlockHouseLevel) {
        soundEngine.playMiss();
        return {
          ok: false,
          message: `Reach House Level ${item.unlockHouseLevel} to unlock`,
        };
      }

      if (state.chips < item.price) {
        soundEngine.playMiss();
        return {ok: false, message: `Need ${item.price - state.chips} more chips`};
      }

      soundEngine.playFanfare();
      setState((prev) => ({
        ...prev,
        chips: prev.chips - item.price,
        ownedCosmetics: [...prev.ownedCosmetics, item.id],
        equipped: applyCosmetic(prev.equipped, item.category, item.id),
      }));
      pushToast(-item.price, `Unlocked ${item.name}`);
      return {ok: true, message: `Purchased & equipped ${item.name}`};
    },
    [state.ownedCosmetics, state.chips, houseRank.level, pushToast]
  );

  const toggleMute = useCallback(() => {
    setState((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.muted = nextMuted;
      if (!nextMuted) soundEngine.playClick();
      return {...prev, muted: nextMuted};
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<PlayerProfile>) => {
    setState((prev) => {
      const nextName =
        typeof updates.name === 'string'
          ? updates.name.trim().slice(0, 24) || 'Club Regular'
          : prev.profile.name;
      const nextAvatarId = updates.avatarId ?? prev.profile.avatarId;
      return {
        ...prev,
        profile: {
          name: nextName,
          avatarId: nextAvatarId,
        },
      };
    });
  }, []);

  return {
    state,
    houseRank,
    toasts,
    highScoreCelebration,
    clearHighScoreCelebration,
    canClaimDailyLogin,
    dailyLoginReward,
    dailyChallengeReady,
    awardChips,
    recordRoundResult,
    claimDailyLogin,
    claimDailyChallenge,
    buyOrEquipCosmetic,
    toggleMute,
    updateProfile,
  };
}

function applyCosmetic(
  equipped: ClubState['equipped'],
  category: CosmeticCategory,
  id: string
): ClubState['equipped'] {
  switch (category) {
    case 'cardBack':
      return {...equipped, cardBack: id as CardBackId};
    case 'tableFelt':
      return {...equipped, tableFelt: id as TableFeltId};
    case 'cardFace':
      return {...equipped, cardFace: id as CardFaceId};
    case 'chipSkin':
      return {...equipped, chipSkin: id as ChipSkinId};
  }
}
