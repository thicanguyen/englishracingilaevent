import React from 'react';
import { Play, Sparkles, Volume2 } from 'lucide-react';
import { getThemeWorld } from '../constants/themeWorlds';
import { EventBranding, MapId } from '../types/game';
import { IlaLogo } from './IlaLogo';
import { ThemeBackdrop } from './ThemeBackdrop';
import { WorldShowcaseStage } from './WorldSceneLayers';

interface SplashScreenProps {
  branding: EventBranding;
  themeId: MapId | string;
  onTapToPlay: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  branding,
  themeId,
  onTapToPlay,
}) => {
  const world = getThemeWorld(themeId);

  return (
    <ThemeBackdrop themeId={world.id} showHorizonScenery artworkOpacity={0.7}>
      <div className="flex-1 flex flex-col items-center justify-between px-4 sm:px-8 py-4 sm:py-6 gap-3 select-none">
        {/* Top Event & World Bar */}
        <div className="w-full max-w-6xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-black text-white/95 bg-slate-950/55 border border-white/25 rounded-2xl px-3.5 py-2 backdrop-blur-xs">
            <Sparkles className="w-4 h-4 text-yellow-300 shrink-0" />
            <span className="truncate">
              {branding.eventName} · {world.label}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-white/90 bg-slate-950/50 border border-white/20 rounded-2xl px-3.5 py-2 backdrop-blur-xs shrink-0">
            <Volume2 className="w-4 h-4 text-yellow-300" />
            <span>Tap button to start music</span>
          </div>
        </div>

        {/* Center Hero: Official ILA 30 Years Logo + Branding + Animated World Diorama */}
        <div className="w-full max-w-4xl flex flex-col items-center text-center gap-3.5 sm:gap-4 my-auto animate-arcade-in">
          {/* Official ILA 30 Years Logo in Clean White Container */}
          <IlaLogo
            customLogoUrl={branding.logoDataUrl}
            size="xl"
            className="ring-4 ring-yellow-300/80"
          />

          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.03] text-balance drop-shadow-[0_6px_0_rgba(15,23,42,0.8)]">
              ILA ENGLISH{' '}
              <span className="text-yellow-300">BUZZER</span>{' '}
              RACING
            </h1>

            <p className="text-base sm:text-xl md:text-2xl font-extrabold text-white drop-shadow-[0_2px_6px_rgba(15,23,42,0.85)]">
              Think Fast. Answer Right. Race to Win!
            </p>
          </div>

          {/* Immersive Animated World Showcase Stage */}
          <WorldShowcaseStage
            mapId={world.id}
            heightClass="h-44 sm:h-52 max-w-3xl"
            showTrackLabel
          />

          {/* Giant Animated TAP TO PLAY CTA */}
          <button
            type="button"
            onClick={onTapToPlay}
            className="animate-arcade-pulse mt-1 group relative px-10 sm:px-14 py-4 sm:py-5 rounded-3xl bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-950 font-black text-2xl sm:text-4xl tracking-tight border-4 border-white shadow-[0_10px_0_#B45309,0_20px_35px_rgba(0,0,0,0.45)] hover:brightness-105 active:translate-y-1.5 active:shadow-[0_4px_0_#B45309] transition-all flex items-center gap-4 cursor-pointer whitespace-nowrap"
          >
            <span className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-slate-950 text-yellow-300 flex items-center justify-center shadow-inner shrink-0">
              <Play className="w-6 h-6 sm:w-8 sm:h-8 fill-current ml-0.5" />
            </span>
            <span>TAP TO PLAY</span>
          </button>
        </div>

        {/* Quiet Footer */}
        <p className="text-xs sm:text-sm font-bold text-white/85 drop-shadow text-center">
          2 to 4 Players · Tabletop Touch Racing Arena
        </p>
      </div>
    </ThemeBackdrop>
  );
};
