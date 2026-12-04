import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { EventBranding, RacingMap } from '../types/game';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop, getArcadeThemeMeta } from './ThemeBackdrop';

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
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeMaps.length]);

  const currentMap = activeMaps[mapIndex % Math.max(1, activeMaps.length)];
  const theme = getArcadeThemeMeta(currentMap?.id || 'classic');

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
      <ThemeBackdrop themeId={theme.id} showHorizonScenery>
        <div className="flex-1 flex flex-col items-center justify-between px-6 py-8 gap-4">
          {/* Logo Header */}
          <div className="text-center animate-arcade-in">
            <p className="text-xs sm:text-sm font-black tracking-widest uppercase text-yellow-300">
              {branding.centerName} · {branding.eventName}
            </p>
            <h1 className="text-4xl sm:text-6xl font-black text-white drop-shadow-[0_5px_0_rgba(15,23,42,0.75)] mt-1 text-balance">
              ENGLISH <span className="text-yellow-300">BUZZER</span> RACING
            </h1>
            <p className="text-base sm:text-lg font-extrabold text-white/90 mt-1">
              Think Fast. Answer Right. Race to Win!
            </p>
          </div>

          {/* Cycling Map Preview Showcase */}
          {currentMap && (
            <div
              key={currentMap.id}
              className="w-full max-w-3xl rounded-3xl overflow-hidden border-4 shadow-2xl bg-slate-900/90 animate-arcade-in"
              style={{ borderColor: theme.cardBorder }}
            >
              <div className="relative h-48 sm:h-64 w-full overflow-hidden">
                <img
                  src={currentMap.preview_image}
                  alt={currentMap.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-yellow-300">
                      Featured Track · {mapIndex + 1} / {activeMaps.length}
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white">
                      {currentMap.name}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-white/85 line-clamp-1">
                      {currentMap.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Animated Racing Cars Strip */}
              <div
                className="relative h-20 overflow-hidden border-t-4"
                style={{ backgroundColor: theme.trackAsphalt, borderColor: theme.ribbonColorA }}
              >
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/30" />
                <div
                  className="absolute top-1.5 left-0 animate-car-cruise"
                  style={{ animationDuration: '4.2s' }}
                >
                  <CarSprite
                    styleId="formula"
                    colorHex={PLAYER_COLORS[0].hex}
                    darkHex={PLAYER_COLORS[0].darkHex}
                    lightHex={PLAYER_COLORS[0].lightHex}
                    mapId={currentMap.id}
                    isMoving
                    isNitro
                    className="w-16 h-10"
                  />
                </div>
                <div
                  className="absolute bottom-1.5 left-0 animate-car-cruise"
                  style={{ animationDuration: '5.1s', animationDelay: '-2.3s' }}
                >
                  <CarSprite
                    styleId="monster"
                    colorHex={PLAYER_COLORS[1].hex}
                    darkHex={PLAYER_COLORS[1].darkHex}
                    lightHex={PLAYER_COLORS[1].lightHex}
                    mapId={currentMap.id}
                    isMoving
                    className="w-16 h-10"
                  />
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
