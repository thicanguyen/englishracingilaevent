import React from 'react';
import { Flag, Play, Volume2 } from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { EventBranding, MapId } from '../types/game';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop, getArcadeThemeMeta } from './ThemeBackdrop';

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
  const theme = getArcadeThemeMeta(themeId);

  return (
    <ThemeBackdrop themeId={theme.id} showHorizonScenery>
      <div className="flex-1 flex flex-col items-center justify-between px-4 sm:px-8 py-4 sm:py-6 gap-4 select-none">
        {/* Top Center Branding Bar */}
        <div className="w-full max-w-5xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {branding.logoDataUrl ? (
              <img
                src={branding.logoDataUrl}
                alt={branding.centerName}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-contain bg-white p-1 border-2 border-white/60 shadow-lg shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center bg-white text-slate-900 border-2 border-yellow-300 shadow-lg shrink-0"
              >
                <Flag className="w-7 h-7 text-blue-600" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-white truncate">
                {branding.centerName || 'English Buzzer Racing'}
              </div>
              <div className="text-xs font-bold text-white/80 truncate">
                {branding.eventName} · {theme.label}
              </div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-white/85 shrink-0">
            <Volume2 className="w-4 h-4 text-yellow-300" />
            <span>Tap button to start music</span>
          </div>
        </div>

        {/* Center Hero Logo & Animated Arcade Track Stage */}
        <div className="w-full max-w-4xl flex flex-col items-center text-center gap-4 my-auto animate-arcade-in">
          {/* Checkered Flag Crest + Title */}
          <div className="relative flex flex-col items-center">
            <div className="flex items-center justify-center gap-4 mb-2">
              <svg viewBox="0 0 64 48" className="w-11 h-9 sm:w-14 sm:h-11 -rotate-12 drop-shadow-md">
                <rect x="4" y="4" width="5" height="42" rx="2.5" fill="#FDE047" />
                <g transform="translate(9,4)">
                  <rect width="46" height="28" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
                  <rect x="0" y="0" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="23" y="0" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="11.5" y="9.3" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="34.5" y="9.3" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="0" y="18.6" width="11.5" height="9.4" fill="#0F172A" />
                  <rect x="23" y="18.6" width="11.5" height="9.4" fill="#0F172A" />
                </g>
              </svg>
              <span className="text-xs sm:text-sm font-black tracking-widest uppercase text-yellow-300 drop-shadow">
                Grand Prix Classroom Edition
              </span>
              <svg viewBox="0 0 64 48" className="w-11 h-9 sm:w-14 sm:h-11 rotate-12 scale-x-[-1] drop-shadow-md">
                <rect x="4" y="4" width="5" height="42" rx="2.5" fill="#FDE047" />
                <g transform="translate(9,4)">
                  <rect width="46" height="28" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
                  <rect x="0" y="0" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="23" y="0" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="11.5" y="9.3" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="34.5" y="9.3" width="11.5" height="9.3" fill="#0F172A" />
                  <rect x="0" y="18.6" width="11.5" height="9.4" fill="#0F172A" />
                  <rect x="23" y="18.6" width="11.5" height="9.4" fill="#0F172A" />
                </g>
              </svg>
            </div>

            <h1
              className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white leading-[1.02] text-balance drop-shadow-[0_6px_0_rgba(15,23,42,0.75)]"
            >
              ENGLISH{' '}
              <span className="text-yellow-300">BUZZER</span>{' '}
              RACING
            </h1>

            <p className="mt-3 text-base sm:text-xl md:text-2xl font-extrabold text-white/95 drop-shadow">
              Think Fast. Answer Right. Race to Win!
            </p>
          </div>

          {/* Live Animated Cartoon Racing Strip */}
          <div
            className="w-full max-w-3xl rounded-3xl overflow-hidden border-4 shadow-2xl relative h-28 sm:h-32"
            style={{
              backgroundColor: theme.trackAsphalt,
              borderColor: theme.cardBorder,
            }}
          >
            {/* Top Curb */}
            <div
              className="h-2.5 w-full"
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${theme.ribbonColorA} 0px, ${theme.ribbonColorA} 18px, ${theme.ribbonColorB} 18px, ${theme.ribbonColorB} 36px)`,
              }}
            />
            {/* Center Dashed Lane */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-4 border-dashed border-white/35" />

            {/* Racing Cars Cruising */}
            <div className="relative h-[calc(100%-20px)] w-full overflow-hidden">
              <div
                className="absolute top-2 left-0 animate-car-cruise"
                style={{ animationDuration: '4.6s', animationDelay: '0s' }}
              >
                <CarSprite
                  styleId="formula"
                  colorHex={PLAYER_COLORS[0].hex}
                  darkHex={PLAYER_COLORS[0].darkHex}
                  lightHex={PLAYER_COLORS[0].lightHex}
                  mapId={theme.id}
                  isMoving
                  isNitro
                  className="w-20 h-12 sm:w-24 sm:h-14"
                />
              </div>

              <div
                className="absolute bottom-2 left-0 animate-car-cruise"
                style={{ animationDuration: '5.4s', animationDelay: '-2.2s' }}
              >
                <CarSprite
                  styleId="kart"
                  colorHex={PLAYER_COLORS[1].hex}
                  darkHex={PLAYER_COLORS[1].darkHex}
                  lightHex={PLAYER_COLORS[1].lightHex}
                  mapId={theme.id}
                  isMoving
                  className="w-20 h-12 sm:w-24 sm:h-14"
                />
              </div>

              <div
                className="hidden sm:block absolute top-3 left-0 animate-car-cruise"
                style={{ animationDuration: '6.2s', animationDelay: '-3.8s' }}
              >
                <CarSprite
                  styleId="rocket"
                  colorHex={PLAYER_COLORS[2].hex}
                  darkHex={PLAYER_COLORS[2].darkHex}
                  lightHex={PLAYER_COLORS[2].lightHex}
                  mapId={theme.id}
                  isMoving
                  isNitro
                  className="w-20 h-12 sm:w-24 sm:h-14"
                />
              </div>

              {/* Right-side Finish Checkered Strip */}
              <div className="absolute right-4 inset-y-0 w-3 checkered-strip opacity-90" />
            </div>

            {/* Bottom Curb */}
            <div
              className="h-2.5 w-full absolute bottom-0 inset-x-0"
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${theme.ribbonColorA} 0px, ${theme.ribbonColorA} 18px, ${theme.ribbonColorB} 18px, ${theme.ribbonColorB} 36px)`,
              }}
            />
          </div>

          {/* Giant Animated TAP TO PLAY Button */}
          <button
            type="button"
            onClick={onTapToPlay}
            className="animate-arcade-pulse mt-1 group relative px-10 sm:px-14 py-5 sm:py-6 rounded-3xl bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-950 font-black text-2xl sm:text-4xl tracking-tight border-4 border-white shadow-[0_10px_0_#B45309,0_20px_35px_rgba(0,0,0,0.45)] hover:brightness-105 active:translate-y-1.5 active:shadow-[0_4px_0_#B45309] transition-all flex items-center gap-4 cursor-pointer whitespace-nowrap"
          >
            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-950 text-yellow-300 flex items-center justify-center shadow-inner shrink-0">
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-0.5" />
            </span>
            <span>TAP TO PLAY</span>
          </button>
        </div>

        {/* Bottom Quiet Caption */}
        <p className="text-xs sm:text-sm font-bold text-white/80 text-center">
          2 to 4 Players · Tabletop Touch Arena
        </p>
      </div>
    </ThemeBackdrop>
  );
};
