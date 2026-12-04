import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { getThemeWorld } from '../constants/themeWorlds';
import { EventBranding, RacingMap } from '../types/game';
import { getLobbyTrackForMap, soundEngine } from '../utils/sound';
import { IlaLogo } from './IlaLogo';
import { ThemeBackdrop } from './ThemeBackdrop';
import { WorldShowcaseStage } from './WorldSceneLayers';

interface AttractModeOverlayProps {
  maps: RacingMap[];
  branding: EventBranding;
  onDismiss: () => void;
}

export const AttractModeOverlay: React.FC<AttractModeOverlayProps> = ({
  maps,
  branding,
  onDismiss,
}) => {
  const activeMaps = maps.filter((m) => m.is_active);
  const [mapIndex, setMapIndex] = useState(0);

  useEffect(() => {
    if (activeMaps.length <= 1) return;
    const timer = window.setInterval(() => {
      setMapIndex((prev) => (prev + 1) % activeMaps.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeMaps.length]);

  const currentMap = activeMaps[mapIndex % Math.max(1, activeMaps.length)];
  const world = getThemeWorld(currentMap?.id || 'classic');

  // Crossfade to the featured world's lobby music when cycling attract mode worlds
  useEffect(() => {
    if (soundEngine.isAudioUnlocked()) {
      soundEngine.playMusic(getLobbyTrackForMap(world.id));
    }
  }, [world.id]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onDismiss}
      onKeyDown={onDismiss}
      onTouchStart={onDismiss}
      className="fixed inset-0 z-50 cursor-pointer select-none"
      aria-label="Tap anywhere to return to main menu"
    >
      <ThemeBackdrop themeId={world.id} showHorizonScenery artworkOpacity={0.72}>
        <div className="flex-1 flex flex-col items-center justify-between px-4 sm:px-8 py-5 sm:py-7 gap-4">
          {/* Official ILA 30 Years Brand Header */}
          <div className="flex flex-col items-center text-center gap-2.5 animate-arcade-in">
            <IlaLogo
              customLogoUrl={branding.logoDataUrl}
              size="lg"
              className="ring-3 ring-yellow-300/80"
            />
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white drop-shadow-[0_5px_0_rgba(15,23,42,0.8)] text-balance">
              ILA ENGLISH <span className="text-yellow-300">BUZZER</span> RACING
            </h1>
            <p className="text-sm sm:text-lg font-extrabold text-white/95 drop-shadow">
              Think Fast. Answer Right. Race to Win!
            </p>
          </div>

          {/* Cinematic Cycling World Showcase */}
          {currentMap && (
            <div
              key={currentMap.id}
              className="w-full max-w-4xl space-y-2.5 animate-arcade-in"
            >
              <WorldShowcaseStage
                mapId={currentMap.id}
                heightClass="h-56 sm:h-68"
                className="shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-slate-950/75 border border-white/25 backdrop-blur-xs">
                <div className="min-w-0">
                  <div className="text-[11px] font-black uppercase tracking-widest text-yellow-300">
                    World Preview {mapIndex + 1} / {activeMaps.length} · {world.worldSubtitle}
                  </div>
                  <div className="text-lg sm:text-2xl font-black text-white truncate">
                    {currentMap.name}
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white/85 max-w-md line-clamp-1">
                  {currentMap.description}
                </div>
              </div>
            </div>
          )}

          {/* Pulsing TAP TO PLAY Callout */}
          <div className="animate-arcade-pulse px-10 py-4 rounded-3xl bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-950 font-black text-2xl sm:text-3xl border-4 border-white shadow-[0_8px_0_#B45309] flex items-center gap-3">
            <Play className="w-7 h-7 fill-current" />
            <span>TAP TO PLAY</span>
          </div>
        </div>
      </ThemeBackdrop>
    </div>
  );
};
