import React, {useState} from 'react';
import {Check, Lock, Paintbrush, Sparkles} from 'lucide-react';
import {
  COSMETIC_CATALOG,
  HouseRankInfo,
  SHOP_TIERS,
  TABLE_FELT_THEMES,
} from '../data/catalog';
import {
  CardBackId,
  CardFaceId,
  ChipSkinId,
  ClubState,
  CosmeticCategory,
  PlayingCard,
  TableFeltId,
} from '../types/club';
import {soundEngine} from '../utils/sound';
import {ChipCounter, ChipTokenSvg} from './ChipDisplay';
import {PlayingCardView} from './PlayingCardView';

interface YourTableShopProps {
  state: ClubState;
  houseRank: HouseRankInfo;
  initialTab?: CosmeticCategory;
  onBuyOrEquip: (itemId: string) => {ok: boolean; message: string};
}

const CATEGORY_TABS: {id: CosmeticCategory; label: string}[] = [
  {id: 'cardBack', label: 'Card Backs'},
  {id: 'tableFelt', label: 'Table Felt'},
  {id: 'cardFace', label: 'Card Faces'},
  {id: 'chipSkin', label: 'Chip Skins'},
];

const SAMPLE_CARD_A: PlayingCard = {id: 'shop-a', suit: 'hearts', rank: 14};
const SAMPLE_CARD_B: PlayingCard = {id: 'shop-b', suit: 'diamonds', rank: 10};
const SAMPLE_CARD_C: PlayingCard = {id: 'shop-c', suit: 'clubs', rank: 12};

export const YourTableShop: React.FC<YourTableShopProps> = ({
  state,
  houseRank,
  initialTab = 'cardBack',
  onBuyOrEquip,
}) => {
  const [activeTab, setActiveTab] = useState<CosmeticCategory>(initialTab);
  const [previewOverride, setPreviewOverride] = useState<{
    category: CosmeticCategory;
    id: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const previewFeltId = (
    previewOverride?.category === 'tableFelt'
      ? previewOverride.id
      : state.equipped.tableFelt
  ) as TableFeltId;
  const previewCardBack = (
    previewOverride?.category === 'cardBack'
      ? previewOverride.id
      : state.equipped.cardBack
  ) as CardBackId;
  const previewCardFace = (
    previewOverride?.category === 'cardFace'
      ? previewOverride.id
      : state.equipped.cardFace
  ) as CardFaceId;
  const previewChipSkin = (
    previewOverride?.category === 'chipSkin'
      ? previewOverride.id
      : state.equipped.chipSkin
  ) as ChipSkinId;

  const feltTheme = TABLE_FELT_THEMES[previewFeltId] ?? TABLE_FELT_THEMES['deep-teal'];
  const items = COSMETIC_CATALOG.filter((item) => item.category === activeTab);

  const isEquipped = (category: CosmeticCategory, id: string) => {
    switch (category) {
      case 'cardBack':
        return state.equipped.cardBack === id;
      case 'tableFelt':
        return state.equipped.tableFelt === id;
      case 'cardFace':
        return state.equipped.cardFace === id;
      case 'chipSkin':
        return state.equipped.chipSkin === id;
    }
  };

  const handleAction = (itemId: string) => {
    const res = onBuyOrEquip(itemId);
    setFeedback(res.message);
    if (res.ok) {
      setPreviewOverride(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      {/* Header & Live Table Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl retro-lounge-panel p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-[var(--font-mono)] font-bold uppercase tracking-wider text-[#F5B93A]">
              <Paintbrush className="w-4 h-4" />
              <span>Your Table · Cosmetic Shop</span>
            </div>
            <h1 className="mt-1 font-[var(--font-display)] text-2xl sm:text-3xl text-[#FCE08B] drop-shadow-[0_1.5px_0_#071D20]">
              Dress Your Felt
            </h1>
            <p className="mt-2 text-sm text-[#F6EFE2]/82 leading-relaxed">
              Every item here is purely cosmetic — zero pay-to-win. Level up your House Rank
              across all four games to unlock higher shop tiers.
            </p>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-[var(--font-mono)] font-bold">
              <span className="text-[#F6EFE2]">House Lv.{houseRank.level}</span>
              <span className="text-[#7DF0A7]">
                Tier {houseRank.tierUnlocked} of 4 Unlocked
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {SHOP_TIERS.map((t) => {
                const unlocked = houseRank.level >= t.unlockLevel;
                return (
                  <div
                    key={t.tier}
                    className={`rounded-lg py-1.5 text-center font-[var(--font-mono)] text-[11px] font-bold ${
                      unlocked
                        ? 'bg-[#E5A93B] text-[#1E1B18] border-2 border-[#1E1B18]'
                        : 'retro-lounge-subcard text-[#F6EFE2]/50'
                    }`}
                  >
                    T{t.tier} · Lv{t.unlockLevel}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Felt Table Preview */}
        <div
          style={{backgroundColor: feltTheme.bg}}
          className="lg:col-span-7 rounded-2xl retro-panel retro-halftone-light p-5 flex flex-col justify-between min-h-[220px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-[var(--font-mono)] text-xs font-bold uppercase tracking-wider text-[#F6EFE2]/90">
              Live Table Preview · {feltTheme.label}
              {previewOverride ? ' (Previewing)' : ' (Equipped)'}
            </span>
            <ChipCounter chips={state.chips} skin={previewChipSkin} compact />
          </div>

          <div className="my-5 flex items-center justify-center gap-3 sm:gap-5">
            <div className="-rotate-6">
              <PlayingCardView faceDown cardBack={previewCardBack} size="md" />
            </div>
            <div className="rotate-2">
              <PlayingCardView card={SAMPLE_CARD_A} cardFace={previewCardFace} size="md" />
            </div>
            <div className="hidden sm:block rotate-6">
              <PlayingCardView card={SAMPLE_CARD_B} cardFace={previewCardFace} size="md" />
            </div>
            <div className="hidden md:block -rotate-3">
              <PlayingCardView card={SAMPLE_CARD_C} cardFace={previewCardFace} size="md" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs font-[var(--font-mono)] text-[#F6EFE2]/85">
            <span>Tap any item below to preview it on your felt</span>
            {previewOverride && (
              <button
                type="button"
                onClick={() => setPreviewOverride(null)}
                className="underline font-bold text-[#E5A93B]"
              >
                Reset Preview
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Category Filter Tabs + Feedback */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {CATEGORY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                  setPreviewOverride(null);
                }}
                className={`retro-btn-sm rounded-xl px-4 py-2 font-[var(--font-display)] text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#E5A93B] text-[#1E1B18]' : 'bg-[#0E3A3E] text-[#F6EFE2]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="rounded-xl retro-lounge-panel-sm px-3.5 py-1.5 font-[var(--font-mono)] font-bold text-xs text-[#FCE08B] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F5B93A]" />
            <span>{feedback}</span>
          </div>
        )}
      </section>

      {/* Items Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-6">
        {items.map((item) => {
          const owned = state.ownedCosmetics.includes(item.id);
          const equipped = isEquipped(item.category, item.id);
          const lockedByLevel = !owned && houseRank.level < item.unlockHouseLevel;
          const canAfford = state.chips >= item.price;
          const isPreviewing =
            previewOverride?.category === item.category && previewOverride.id === item.id;

          return (
            <div
              key={item.id}
              onClick={() => {
                soundEngine.playClick();
                setPreviewOverride({category: item.category, id: item.id});
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPreviewOverride({category: item.category, id: item.id});
                }
              }}
              className={`rounded-2xl retro-lounge-panel p-4 flex flex-col justify-between cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 ${
                equipped
                  ? 'ring-4 ring-[#7DF0A7]'
                  : isPreviewing
                    ? 'ring-4 ring-[#FCE08B]'
                    : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  {/* Visual Swatch / Mini Preview */}
                  <div className="shrink-0">
                    {item.category === 'cardBack' && (
                      <PlayingCardView
                        faceDown
                        cardBack={item.id as CardBackId}
                        size="xs"
                      />
                    )}
                    {item.category === 'cardFace' && (
                      <PlayingCardView
                        card={SAMPLE_CARD_A}
                        cardFace={item.id as CardFaceId}
                        size="xs"
                      />
                    )}
                    {item.category === 'tableFelt' && (
                      <div
                        style={{backgroundColor: item.primaryColor}}
                        className="w-14 h-20 rounded-lg retro-card-shadow retro-halftone-light flex items-end justify-end p-1.5"
                      >
                        <div
                          style={{backgroundColor: item.secondaryColor}}
                          className="w-5 h-5 rounded-full border-2 border-[#1E1B18]"
                        />
                      </div>
                    )}
                    {item.category === 'chipSkin' && (
                      <div className="w-14 h-20 rounded-lg retro-lounge-subcard flex items-center justify-center">
                        <ChipTokenSvg skin={item.id as ChipSkinId} size={42} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-[var(--font-mono)] font-bold text-[#F5B93A]">
                      <span>TIER {item.tier}</span>
                      <span>
                        {owned
                          ? equipped
                            ? 'EQUIPPED'
                            : 'OWNED'
                          : lockedByLevel
                            ? `LV.${item.unlockHouseLevel} REQ`
                            : `${item.price} CHIPS`}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-[var(--font-display)] text-base sm:text-lg text-[#F6EFE2] leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#F6EFE2]/78 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t-2 border-[#EAB64D]/30">
                {equipped ? (
                  <div className="w-full rounded-xl bg-[#3E8A63] text-[#F6EFE2] border-2 border-[#1E1B18] py-2 font-[var(--font-display)] text-xs inline-flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>On Your Table</span>
                  </div>
                ) : owned ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(item.id);
                    }}
                    className="w-full retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl py-2 font-[var(--font-display)] text-xs"
                  >
                    Equip Style
                  </button>
                ) : lockedByLevel ? (
                  <div className="w-full rounded-xl retro-lounge-subcard text-[#F6EFE2]/60 py-2 font-[var(--font-mono)] font-bold text-xs inline-flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Unlock at House Lv.{item.unlockHouseLevel}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(item.id);
                    }}
                    className={`w-full retro-btn-sm rounded-xl py-2 font-[var(--font-display)] text-xs ${
                      canAfford
                        ? 'bg-[#D95D39] text-[#F6EFE2]'
                        : 'bg-[#09282B] text-[#F6EFE2]/50'
                    }`}
                  >
                    {canAfford ? `Buy · ${item.price} Chips` : `Need ${item.price} Chips`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
