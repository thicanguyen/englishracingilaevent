import React from 'react';
import { getThemeWorld, ThemeWorldConfig } from '../constants/themeWorlds';
import { MapId } from '../types/game';
import { TrackScenicEdge } from './ThemedArenaScenery';
import { WorldAmbientParticles, WorldEnvironmentArt } from './WorldSceneLayers';

export type ArcadeThemeMeta = ThemeWorldConfig;

export function getArcadeThemeMeta(mapId?: string): ThemeWorldConfig {
  return getThemeWorld(mapId);
}

interface ThemeBackdropProps {
  themeId: MapId | string;
  showHorizonScenery?: boolean;
  artworkOpacity?: number;
  children: React.ReactNode;
}

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({
  themeId,
  showHorizonScenery = true,
  artworkOpacity = 0.62,
  children,
}) => {
  const theme = getThemeWorld(themeId);

  return (
    <div
      className={`relative min-h-dvh w-full bg-gradient-to-br ${theme.skyGradient} text-white overflow-hidden flex flex-col`}
    >
      {/* Layer 1: High-resolution World Environment Artwork with subtle GPU parallax drift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        <img
          src={theme.backgroundImage}
          alt=""
          style={{ opacity: artworkOpacity }}
          className="w-full h-full object-cover animate-world-drift"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0"
          style={{ background: theme.overlayGradient }}
        />
      </div>

      {/* Layer 2: Multi-layer Horizon World Vector Panorama */}
      {showHorizonScenery && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-72 z-[2] opacity-85 overflow-hidden"
        >
          <WorldEnvironmentArt mapId={theme.id} />
        </div>
      )}

      {/* Layer 3: Theme-Specific Ambient Particle Effects */}
      <WorldAmbientParticles mapId={theme.id} />

      {/* Top Checkered Flag Trim */}
      <div
        className="h-2.5 w-full checkered-strip opacity-90 shrink-0 relative z-10"
        aria-hidden="true"
      />

      {/* Foreground Interactive UI */}
      <div className="relative z-10 flex-1 flex flex-col min-h-0">{children}</div>

      {/* Bottom Curb & Scenic Ground Edge */}
      {showHorizonScenery && (
        <div className="relative z-10 shrink-0 pointer-events-none">
          <TrackScenicEdge mapId={theme.id} />
          <div
            className="h-2.5 w-full"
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
