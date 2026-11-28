import avatarCardShark from '../assets/images/avatar_card_shark_1795847580516.jpg';
import avatarDealerVisor from '../assets/images/avatar_dealer_visor_1795847582266.jpg';
import avatarJazzDiva from '../assets/images/avatar_jazz_diva_1795847577928.jpg';
import avatarLoungeCat from '../assets/images/avatar_lounge_cat_1795847582088.jpg';
import avatarLoungeGentleman from '../assets/images/avatar_lounge_gentleman_1795847578124.jpg';
import avatarLuckyGrandma from '../assets/images/avatar_lucky_grandma_1795847581653.jpg';
import avatarVelvetAce from '../assets/images/avatar_velvet_ace_1795847582202.jpg';
import {ProfileAvatarId} from '../types/club';

export interface ProfileAvatarOption {
  id: ProfileAvatarId;
  label: string;
  src: string;
  imageClass: string;
}

export const PROFILE_AVATARS: ProfileAvatarOption[] = [
  {
    id: 'classic-regular',
    label: 'Ruby',
    src: '/assets/club-avatar.png',
    imageClass: 'w-full h-full object-cover scale-105',
  },
  {
    id: 'lounge-gentleman',
    label: 'Slick Lou',
    src: avatarLoungeGentleman,
    imageClass: 'w-full h-full object-cover scale-[1.14]',
  },
  {
    id: 'jazz-diva',
    label: 'Velvet Billie',
    src: avatarJazzDiva,
    imageClass: 'w-full h-full object-cover scale-[1.14]',
  },
  {
    id: 'card-shark',
    label: 'Ace Morales',
    src: avatarCardShark,
    imageClass: 'w-full h-full object-cover scale-[1.14] object-top',
  },
  {
    id: 'lucky-grandma',
    label: 'Mabel',
    src: avatarLuckyGrandma,
    imageClass: 'w-full h-full object-cover scale-[1.06]',
  },
  {
    id: 'velvet-ace',
    label: 'Johnny',
    src: avatarVelvetAce,
    imageClass: 'w-full h-full object-cover scale-[1.06]',
  },
  {
    id: 'lounge-cat',
    label: 'Tuxedo',
    src: avatarLoungeCat,
    imageClass: 'w-full h-full object-cover scale-[1.12]',
  },
  {
    id: 'classic-dealer',
    label: 'Dealer Gus',
    src: avatarDealerVisor,
    imageClass: 'w-full h-full object-cover scale-[1.06]',
  },
];

export function getProfileAvatar(avatarId: ProfileAvatarId): ProfileAvatarOption {
  return PROFILE_AVATARS.find((a) => a.id === avatarId) ?? PROFILE_AVATARS[0];
}
