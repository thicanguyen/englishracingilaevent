import React from 'react';
import { MapId } from '../types/game';
import { AmbientMapParticles, TrackScenicEdge } from './ThemedArenaScenery';

export interface ArcadeThemeMeta {
  id: MapId;
  label: string;
  bgGradient: string;
  cardBorder: string;
  accentHex: string;
  accentDarkHex: string;
  ribbonColorA: string;
  ribbonColorB: string;
  trackAsphalt: string;
  isDark: boolean;
}

export const ARCADE_THEMES: Record<MapId, ArcadeThemeMeta> = {
  classic: {
    id: 'classic',
    label: 'Classic Racing',
    bgGradient: 'from-sky-500 via-blue-600 to-indigo-800',
    cardBorder: '#38BDF8',
    accentHex: '#FACC15',
    accentDarkHex: '#CA8A04',
    ribbonColorA: '#EF4444',
    ribbonColorB: '#FFFFFF',
    trackAsphalt: '#1E293B',
    isDark: true,
  },
  christmas: {
    id: 'christmas',
    label: 'Christmas Racing',
    bgGradient: 'from-sky-900 via-indigo-900 to-red-950',
    cardBorder: '#FDE047',
    accentHex: '#EF4444',
    accentDarkHex: '#991B1B',
    ribbonColorA: '#DC2626',
    ribbonColorB: '#FFFFFF',
    trackAsphalt: '#0F172A',
    isDark: true,
  },
  halloween: {
    id: 'halloween',
    label: 'Halloween Racing',
    bgGradient: 'from-purple-950 via-indigo-950 to-orange-950',
    cardBorder: '#FB923C',
    accentHex: '#F97316',
    accentDarkHex: '#C2410C',
    ribbonColorA: '#F97316',
    ribbonColorB: '#1E1B4B',
    trackAsphalt: '#1E1B4B',
    isDark: true,
  },
  jungle: {
    id: 'jungle',
    label: 'Jungle Adventure',
    bgGradient: 'from-emerald-700 via-teal-800 to-green-950',
    cardBorder: '#4ADE80',
    accentHex: '#22C55E',
    accentDarkHex: '#15803D',
    ribbonColorA: '#22C55E',
    ribbonColorB: '#FEF08A',
    trackAsphalt: '#78350F',
    isDark: true,
  },
  space: {
    id: 'space',
    label: 'Space Racing',
    bgGradient: 'from-slate-950 via-violet-950 to-sky-950',
    cardBorder: '#38BDF8',
    accentHex: '#38BDF8',
    accentDarkHex: '#0284C7',
    ribbonColorA: '#38BDF8',
    ribbonColorB: '#EC4899',
    trackAsphalt: '#0F172A',
    isDark: true,
  },
  ocean: {
    id: 'ocean',
    label: 'Ocean Racing',
    bgGradient: 'from-cyan-700 via-sky-800 to-blue-950',
    cardBorder: '#22D3EE',
    accentHex: '#06B6D4',
    accentDarkHex: '#0E7490',
    ribbonColorA: '#22D3EE',
    ribbonColorB: '#FDE68A',
    trackAsphalt: '#0C4A6E',
    isDark: true,
  },
};

export function getArcadeThemeMeta(mapId?: string): ArcadeThemeMeta {
  if (mapId && mapId in ARCADE_THEMES) {
    return ARCADE_THEMES[mapId as MapId];
  }
  return ARCADE_THEMES.classic;
}

interface ThemeBackdropProps {
  themeId: MapId | string;
  showHorizonScenery?: boolean;
  children: React.ReactNode;
}

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({
  themeId,
  showHorizonScenery = true,
  children,
}) => {
  const theme = getArcadeThemeMeta(themeId);

  return (
    <div
      className={`relative min-h-dvh w-full bg-gradient-to-br ${theme.bgGradient} text-white overflow-hidden flex flex-col`}
    >
      {/* Subtle Radial Arcade Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 58%)',
        }}
      />

      {/* Dynamic Racing Speed Streaks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25" aria-hidden="true">
        <div
          className="absolute top-[16%] left-0 h-1.5 w-44 rounded-full bg-white/70 animate-speed-streak"
          style={{ animationDuration: '4.2s', animationDelay: '0s' }}
        />
        <div
          className="absolute top-[38%] left-0 h-1 w-56 rounded-full bg-yellow-300/80 animate-speed-streak"
          style={{ animationDuration: '5.5s', animationDelay: '1.3s' }}
        />
        <div
          className="absolute top-[64%] left-0 h-1.5 w-36 rounded-full bg-white/60 animate-speed-streak"
          style={{ animationDuration: '4.8s', animationDelay: '2.1s' }}
        />
        <div
          className="absolute top-[82%] left-0 h-1 w-60 rounded-full bg-sky-200/70 animate-speed-streak"
          style={{ animationDuration: '6.1s', animationDelay: '0.7s' }}
        />
      </div>

      {/* Seasonal Particles (Snowflakes / Space Stars / Ocean Bubbles) */}
      <AmbientMapParticles mapId={theme.id} />

      {/* Checkered Top Edge Trim */}
      <div className="h-2.5 w-full checkered-strip opacity-90 shrink-0 relative z-10" aria-hidden="true" />

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-h-0">{children}</div>

      {/* Optional Bespoke Scenic Horizon Strip Anchored at Bottom */}
      {showHorizonScenery && (
        <div className="relative z-10 shrink-0 pointer-events-none">
          <TrackScenicEdge mapId={theme.id} />
          <div
            className="h-2 w-full"
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, ${theme.ribbonColorA} 0px, ${theme.ribbonColorA} 18px, ${theme.ribbonColorB} 18px, ${theme.ribbonColorB} 36px)`,
            }}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
};
