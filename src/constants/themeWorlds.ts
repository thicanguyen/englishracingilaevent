import { CarStyleId, MapId } from '../types/game';
import { MusicTrackId } from '../utils/sound';

export type WorldParticleType =
  | 'stadium'
  | 'snow'
  | 'jungle'
  | 'halloween'
  | 'space'
  | 'ocean';

export interface ThemeWorldConfig {
  id: MapId;
  label: string;
  worldSubtitle: string;
  description: string;
  backgroundImage: string;
  skyGradient: string;
  overlayGradient: string;
  cardBorder: string;
  accentHex: string;
  accentDarkHex: string;
  ribbonColorA: string;
  ribbonColorB: string;
  trackAsphalt: string;
  trackSurfaceCss: string;
  trackDividerColor: string;
  particleType: WorldParticleType;
  showcaseVehicles: [CarStyleId, CarStyleId, CarStyleId];
  vehicleCategoryLabel: string;
  lobbyMusicTrack: MusicTrackId;
  raceMusicTrack: MusicTrackId;
}

export const THEME_WORLDS: Record<MapId, ThemeWorldConfig> = {
  classic: {
    id: 'classic',
    label: 'Classic Racing',
    worldSubtitle: 'Grand Prix Stadium',
    description:
      'Packed cartoon stadium with cheering crowds, starting lights gantry, and roaring GP racers.',
    backgroundImage: '/src/assets/images/map_classic_racing_1796373809879.jpg',
    skyGradient: 'from-sky-500 via-blue-700 to-indigo-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.28) 45%, rgba(15,23,42,0.72) 100%)',
    cardBorder: '#FACC15',
    accentHex: '#FACC15',
    accentDarkHex: '#B45309',
    ribbonColorA: '#EF4444',
    ribbonColorB: '#FFFFFF',
    trackAsphalt: '#1E293B',
    trackSurfaceCss: 'linear-gradient(180deg, #334155 0%, #1E293B 55%, #0F172A 100%)',
    trackDividerColor: 'rgba(255,255,255,0.48)',
    particleType: 'stadium',
    showcaseVehicles: ['formula', 'kart', 'rocket'],
    vehicleCategoryLabel: 'Grand Prix Racers',
    lobbyMusicTrack: 'lobby:classic',
    raceMusicTrack: 'race:classic',
  },
  christmas: {
    id: 'christmas',
    label: 'Christmas Racing',
    worldSubtitle: 'Snowy North Pole Village',
    description:
      'Snow-blanketed cottages, glowing festive trees, candy cane barriers, reindeer, and Santa sleighs.',
    backgroundImage: '/src/assets/images/map_christmas_racing_1796373809381.jpg',
    skyGradient: 'from-sky-900 via-indigo-950 to-red-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(12,35,68,0.46) 0%, rgba(15,23,42,0.28) 45%, rgba(69,10,10,0.68) 100%)',
    cardBorder: '#FDE047',
    accentHex: '#EF4444',
    accentDarkHex: '#991B1B',
    ribbonColorA: '#DC2626',
    ribbonColorB: '#FFFFFF',
    trackAsphalt: '#DBEAFE',
    trackSurfaceCss: 'linear-gradient(180deg, #F8FAFC 0%, #DBEAFE 52%, #BAE6FD 100%)',
    trackDividerColor: 'rgba(37,99,235,0.38)',
    particleType: 'snow',
    showcaseVehicles: ['kart', 'formula', 'monster'],
    vehicleCategoryLabel: 'Santa Sleigh Cruisers',
    lobbyMusicTrack: 'lobby:christmas',
    raceMusicTrack: 'race:christmas',
  },
  jungle: {
    id: 'jungle',
    label: 'Jungle Adventure',
    worldSubtitle: 'Tropical Rainforest Trail',
    description:
      'Giant rainforest canopy, cascading waterfalls, wooden suspension bridges, parrots, and safari buggies.',
    backgroundImage: '/src/assets/images/map_jungle_adventure_1796373811199.jpg',
    skyGradient: 'from-emerald-700 via-teal-800 to-green-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(6,78,59,0.42) 0%, rgba(20,83,45,0.26) 45%, rgba(5,46,22,0.74) 100%)',
    cardBorder: '#4ADE80',
    accentHex: '#22C55E',
    accentDarkHex: '#15803D',
    ribbonColorA: '#22C55E',
    ribbonColorB: '#FEF08A',
    trackAsphalt: '#78350F',
    trackSurfaceCss:
      'repeating-linear-gradient(90deg, #B45309 0px, #B45309 28px, #78350F 28px, #78350F 32px)',
    trackDividerColor: 'rgba(254,240,138,0.52)',
    particleType: 'jungle',
    showcaseVehicles: ['monster', 'dino', 'kart'],
    vehicleCategoryLabel: 'Off-Road Safari Buggies',
    lobbyMusicTrack: 'lobby:jungle',
    raceMusicTrack: 'race:jungle',
  },
  halloween: {
    id: 'halloween',
    label: 'Halloween Racing',
    worldSubtitle: 'Moonlit Pumpkin Castle',
    description:
      'Friendly haunted castle, glowing jack-o’-lanterns, purple night sky, swooping bats, and spooky rides.',
    backgroundImage: '/src/assets/images/map_halloween_racing_1796373811609.jpg',
    skyGradient: 'from-purple-950 via-indigo-950 to-orange-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(46,16,101,0.48) 0%, rgba(30,27,75,0.28) 45%, rgba(24,10,49,0.76) 100%)',
    cardBorder: '#FB923C',
    accentHex: '#F97316',
    accentDarkHex: '#C2410C',
    ribbonColorA: '#F97316',
    ribbonColorB: '#1E1B4B',
    trackAsphalt: '#2E1065',
    trackSurfaceCss: 'linear-gradient(180deg, #4C1D95 0%, #2E1065 55%, #1E1B4B 100%)',
    trackDividerColor: 'rgba(251,146,60,0.52)',
    particleType: 'halloween',
    showcaseVehicles: ['dino', 'monster', 'formula'],
    vehicleCategoryLabel: 'Spooky Pumpkin Buggies',
    lobbyMusicTrack: 'lobby:halloween',
    raceMusicTrack: 'race:halloween',
  },
  space: {
    id: 'space',
    label: 'Space Racing',
    worldSubtitle: 'Galactic Starway Circuit',
    description:
      'Deep-space nebulae, ringed planets, futuristic orbital stations, shooting stars, and hyper-spaceships.',
    backgroundImage: '/src/assets/images/map_space_racing_1796373811805.jpg',
    skyGradient: 'from-slate-950 via-violet-950 to-sky-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(9,13,31,0.45) 0%, rgba(30,27,75,0.25) 45%, rgba(2,6,23,0.75) 100%)',
    cardBorder: '#38BDF8',
    accentHex: '#38BDF8',
    accentDarkHex: '#0284C7',
    ribbonColorA: '#38BDF8',
    ribbonColorB: '#EC4899',
    trackAsphalt: '#0F172A',
    trackSurfaceCss: 'linear-gradient(180deg, #1E1B4B 0%, #0F172A 55%, #090D1F 100%)',
    trackDividerColor: 'rgba(56,189,248,0.55)',
    particleType: 'space',
    showcaseVehicles: ['rocket', 'cyber', 'formula'],
    vehicleCategoryLabel: 'Hyper-Space Cruisers',
    lobbyMusicTrack: 'lobby:space',
    raceMusicTrack: 'race:space',
  },
  ocean: {
    id: 'ocean',
    label: 'Ocean Racing',
    worldSubtitle: 'Coral Reef Lagoon',
    description:
      'Sunlit tropical islands, glowing coral reefs, playful sea turtles & fish, rising bubbles, and hydro speedboats.',
    backgroundImage: '/src/assets/images/map_ocean_racing_1796373814395.jpg',
    skyGradient: 'from-cyan-700 via-sky-800 to-blue-950',
    overlayGradient:
      'linear-gradient(180deg, rgba(14,116,144,0.38) 0%, rgba(3,105,161,0.24) 45%, rgba(8,47,73,0.74) 100%)',
    cardBorder: '#22D3EE',
    accentHex: '#06B6D4',
    accentDarkHex: '#0E7490',
    ribbonColorA: '#22D3EE',
    ribbonColorB: '#FDE68A',
    trackAsphalt: '#0369A1',
    trackSurfaceCss: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 55%, #0369A1 100%)',
    trackDividerColor: 'rgba(255,255,255,0.56)',
    particleType: 'ocean',
    showcaseVehicles: ['formula', 'rocket', 'cyber'],
    vehicleCategoryLabel: 'Aquatic Speedboats',
    lobbyMusicTrack: 'lobby:ocean',
    raceMusicTrack: 'race:ocean',
  },
};

export function getThemeWorld(mapId?: string): ThemeWorldConfig {
  if (mapId && mapId in THEME_WORLDS) {
    return THEME_WORLDS[mapId as MapId];
  }
  return THEME_WORLDS.classic;
}
