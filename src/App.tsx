/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {CasinoFloorHub} from './components/CasinoFloorHub';
import {HigherOrLowerGame} from './components/HigherOrLowerGame';
import {LuckyDrawPokerGame} from './components/LuckyDrawPokerGame';
import {OfflineIndicator} from './components/PWAInstallButton';
import {PairPeekGame} from './components/PairPeekGame';
import {RetroConfetti} from './components/RetroConfetti';
import {Rules} from './components/Rules';
import {SpeedMatchGame} from './components/SpeedMatchGame';
import {SplashScreen} from './components/SplashAndTitle';
import {TopBar} from './components/TopBar';
import {YourTableShop} from './components/YourTableShop';
import {TABLE_FELT_THEMES} from './data/catalog';
import {useClubState} from './hooks/useClubState';
import {CosmeticCategory, GameId, ScreenId} from './types/club';
import {soundEngine} from './utils/sound';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [screen, setScreen] = useState<ScreenId>('hub');
  const [shopTab, setShopTab] = useState<CosmeticCategory>('cardBack');
  const [showRules, setShowRules] = useState(false);

  const {
    state,
    houseRank,
    toasts,
    highScoreCelebration,
    clearHighScoreCelebration,
    canClaimDailyLogin,
    dailyLoginReward,
    dailyChallengeReady,
    recordRoundResult,
    claimDailyLogin,
    claimDailyChallenge,
    buyOrEquipCosmetic,
    toggleMute,
    updateProfile,
  } = useClubState();

  const feltTheme =
    TABLE_FELT_THEMES[state.equipped.tableFelt] ?? TABLE_FELT_THEMES['deep-teal'];

  const activeGame: GameId | undefined =
    screen === 'hilo' ||
    screen === 'speed' ||
    screen === 'peek' ||
    screen === 'poker'
      ? screen
      : undefined;

  const handleSelectScreen = (nextScreen: ScreenId, nextShopTab?: CosmeticCategory) => {
    if (nextShopTab) {
      setShopTab(nextShopTab);
    }
    setShowRules(false);
    setScreen(nextScreen);
  };

  // Global 'M' key shortcut to mute/unmute
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMute]);

  return (
    <>
      {showSplash && (
        <SplashScreen
          chipSkin={state.equipped.chipSkin}
          onDone={() => setShowSplash(false)}
        />
      )}

      {screen === 'hub' ? (
        <CasinoFloorHub
          state={state}
          houseRank={houseRank}
          toasts={toasts}
          canClaimDailyLogin={canClaimDailyLogin}
          dailyLoginReward={dailyLoginReward}
          dailyChallengeReady={dailyChallengeReady}
          onClaimDailyLogin={claimDailyLogin}
          onClaimDailyChallenge={claimDailyChallenge}
          onSelectScreen={handleSelectScreen}
          onToggleMute={toggleMute}
          onReplaySplash={() => setShowSplash(true)}
          onUpdateProfile={updateProfile}
        />
      ) : (
        <div
          style={{backgroundColor: feltTheme.bg}}
          className="min-h-screen w-full retro-halftone-light transition-colors duration-300 flex flex-col"
        >
          <TopBar
            activeScreen={screen}
            onNavigate={handleSelectScreen}
            chips={state.chips}
            chipSkin={state.equipped.chipSkin}
            toasts={toasts}
            muted={state.muted}
            onToggleMute={toggleMute}
            onOpenRules={
              activeGame
                ? () => {
                    soundEngine.playClick();
                    setShowRules(true);
                  }
                : undefined
            }
            headerBg={feltTheme.bgDark}
          />

          <main className="flex-1 w-full">
            {screen === 'hilo' && (
              <HigherOrLowerGame
                equipped={state.equipped}
                bestStreak={state.tables.hilo.bestScore}
                onRoundComplete={(res) =>
                  recordRoundResult({game: 'hilo', ...res})
                }
              />
            )}

            {screen === 'speed' && (
              <SpeedMatchGame
                equipped={state.equipped}
                winsCount={state.tables.speed.wins}
                onRoundComplete={(res) =>
                  recordRoundResult({game: 'speed', ...res})
                }
              />
            )}

            {screen === 'peek' && (
              <PairPeekGame
                equipped={state.equipped}
                bestMoves={state.tables.peek.bestScore}
                onRoundComplete={(res) =>
                  recordRoundResult({game: 'peek', ...res})
                }
              />
            )}

            {screen === 'poker' && (
              <LuckyDrawPokerGame
                equipped={state.equipped}
                bestPayout={state.tables.poker.bestScore}
                onRoundComplete={(res) =>
                  recordRoundResult({game: 'poker', ...res})
                }
              />
            )}

            {screen === 'shop' && (
              <YourTableShop
                key={shopTab}
                state={state}
                houseRank={houseRank}
                initialTab={shopTab}
                onBuyOrEquip={buyOrEquipCosmetic}
              />
            )}
          </main>
        </div>
      )}

      <Rules
        isOpen={showRules}
        initialGame={activeGame ?? 'hilo'}
        onClose={() => setShowRules(false)}
      />

      <RetroConfetti
        celebration={highScoreCelebration}
        onComplete={clearHighScoreCelebration}
      />

      <OfflineIndicator />
    </>
  );
}
