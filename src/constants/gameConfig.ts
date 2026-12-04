import {
  CarStyleId,
  EventBranding,
  EventRecord,
  PlayerColorOption,
  PlayerConfig,
  RacingMap,
} from '../types/game';

export const PLAYER_COLORS: PlayerColorOption[] = [
  { id: 'red', name: 'Red', hex: '#EF4444', darkHex: '#B91C1C', lightHex: '#FEE2E2' },
  { id: 'blue', name: 'Blue', hex: '#2563EB', darkHex: '#1D4ED8', lightHex: '#DBEAFE' },
  { id: 'green', name: 'Green', hex: '#16A34A', darkHex: '#15803D', lightHex: '#DCFCE7' },
  { id: 'yellow', name: 'Yellow', hex: '#EAB308', darkHex: '#A16207', lightHex: '#FEF9C3' },
  { id: 'purple', name: 'Purple', hex: '#9333EA', darkHex: '#7E22CE', lightHex: '#F3E8FF' },
  { id: 'orange', name: 'Orange', hex: '#F97316', darkHex: '#C2410C', lightHex: '#FFEDD5' },
];

export const CAR_STYLES: { id: CarStyleId; label: string }[] = [
  { id: 'kart', label: 'Turbo Kart' },
  { id: 'formula', label: 'Speed F1' },
  { id: 'monster', label: 'Monster 4x4' },
  { id: 'rocket', label: 'Rocket Jet' },
  { id: 'dino', label: 'Dino Buggy' },
  { id: 'cyber', label: 'Astro Racer' },
];

export const DEFAULT_PLAYERS: PlayerConfig[] = [
  { id: 1, uuid: '11111111-1111-4111-8111-111111111101', nickname: 'Player 1', carStyle: 'kart', colorId: 'red', seatingSide: 'top' },
  { id: 2, uuid: '11111111-1111-4111-8111-111111111102', nickname: 'Player 2', carStyle: 'formula', colorId: 'blue', seatingSide: 'bottom' },
  { id: 3, uuid: '11111111-1111-4111-8111-111111111103', nickname: 'Player 3', carStyle: 'monster', colorId: 'green', seatingSide: 'bottom' },
  { id: 4, uuid: '11111111-1111-4111-8111-111111111104', nickname: 'Player 4', carStyle: 'rocket', colorId: 'yellow', seatingSide: 'bottom' },
];

export const DEFAULT_MAPS: RacingMap[] = [
  {
    id: 'classic',
    name: 'Classic Racing',
    description: 'Sunny Grand Prix circuit with red-white curbs and checkered banners.',
    preview_image: '/src/assets/images/map_classic_racing_1796373809879.jpg',
    theme_config: {
      accent: '#2563EB',
      trackBg: '#334155',
      trackBorder: '#0F172A',
      curbA: '#EF4444',
      curbB: '#FFFFFF',
      arenaBg: 'from-sky-300 via-sky-100 to-emerald-100',
      laneBg: 'rgba(51,65,85,0.92)',
      isDark: false,
      decorType: 'classic',
    },
    is_active: true,
  },
  {
    id: 'christmas',
    name: 'Christmas Racing',
    description: 'Snowy winter track with candy cane curbs and twinkling holiday trees.',
    preview_image: '/src/assets/images/map_christmas_racing_1796373809381.jpg',
    theme_config: {
      accent: '#DC2626',
      trackBg: '#1E293B',
      trackBorder: '#7F1D1D',
      curbA: '#DC2626',
      curbB: '#F8FAFC',
      arenaBg: 'from-indigo-900 via-sky-800 to-slate-900',
      laneBg: 'rgba(30,41,59,0.94)',
      isDark: true,
      decorType: 'christmas',
    },
    is_active: true,
  },
  {
    id: 'halloween',
    name: 'Halloween Racing',
    description: 'Moonlit pumpkin circuit with glowing lanterns and friendly bats.',
    preview_image: '/src/assets/images/map_halloween_racing_1796373811609.jpg',
    theme_config: {
      accent: '#F97316',
      trackBg: '#2E1065',
      trackBorder: '#581C87',
      curbA: '#F97316',
      curbB: '#1E1B4B',
      arenaBg: 'from-purple-950 via-indigo-950 to-slate-950',
      laneBg: 'rgba(46,16,101,0.94)',
      isDark: true,
      decorType: 'halloween',
    },
    is_active: true,
  },
  {
    id: 'jungle',
    name: 'Jungle Adventure',
    description: 'Wooden tropical bridge through lush palm trees and sunlit waterfalls.',
    preview_image: '/src/assets/images/map_jungle_adventure_1796373811199.jpg',
    theme_config: {
      accent: '#16A34A',
      trackBg: '#78350F',
      trackBorder: '#14532D',
      curbA: '#22C55E',
      curbB: '#FEF08A',
      arenaBg: 'from-emerald-300 via-lime-100 to-teal-100',
      laneBg: 'rgba(120,53,15,0.9)',
      isDark: false,
      decorType: 'jungle',
    },
    is_active: true,
  },
  {
    id: 'space',
    name: 'Space Racing',
    description: 'Rainbow starlight highway floating past glowing planets and nebulae.',
    preview_image: '/src/assets/images/map_space_racing_1796373811805.jpg',
    theme_config: {
      accent: '#8B5CF6',
      trackBg: '#0F172A',
      trackBorder: '#312E81',
      curbA: '#38BDF8',
      curbB: '#EC4899',
      arenaBg: 'from-slate-950 via-violet-950 to-indigo-950',
      laneBg: 'rgba(15,23,42,0.95)',
      isDark: true,
      decorType: 'space',
    },
    is_active: true,
  },
  {
    id: 'ocean',
    name: 'Ocean Racing',
    description: 'Sunlit coral reef seabed track surrounded by bubbles and seashells.',
    preview_image: '/src/assets/images/map_ocean_racing_1796373814395.jpg',
    theme_config: {
      accent: '#0891B2',
      trackBg: '#0C4A6E',
      trackBorder: '#164E63',
      curbA: '#22D3EE',
      curbB: '#FDE68A',
      arenaBg: 'from-cyan-300 via-sky-200 to-teal-100',
      laneBg: 'rgba(12,74,110,0.92)',
      isDark: false,
      decorType: 'ocean',
    },
    is_active: true,
  },
];

export const DEFAULT_EVENTS: EventRecord[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'ILA English Festival 2026',
    center_name: 'ILA English Buzzer Racing',
    created_at: new Date().toISOString(),
  },
];

export const DEFAULT_BRANDING: EventBranding = {
  eventId: '00000000-0000-4000-8000-000000000001',
  eventName: 'ILA English Festival 2026',
  centerName: 'ILA English Buzzer Racing',
  logoDataUrl: null,
  brandColor: '#2563EB',
  defaultTheme: 'classic',
};

export const READING_DURATION_MS = 2000;
export const QUESTION_DURATION_SEC = 15;
export const ANSWER_DURATION_SEC = 5;
export const FEEDBACK_DURATION_MS = 2200;
