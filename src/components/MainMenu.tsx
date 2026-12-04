import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Flag,
  Music,
  Play,
  Settings,
  ShieldCheck,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { AudioPreferences, EventBranding, MapId, RacingMap } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AttractModeOverlay } from './AttractModeOverlay';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop, getArcadeThemeMeta } from './ThemeBackdrop';

interface MainMenuProps {
  branding: EventBranding;
  themeId: MapId | string;
  maps: RacingMap[];
  audioPrefs: AudioPreferences;
  isSettingsOpen: boolean;
  onPlayGame: () => void;
  onOpenLeaderboard: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onOpenAdmin: () => void;
  onToggleMusic: () => void;
}

const IDLE_ATTRACT_MS = 60_000;

export const MainMenu: React.FC<MainMenuProps> = ({
  branding,
  themeId,
  maps,
  audioPrefs,
  isSettingsOpen,
  onPlayGame,
  onOpenLeaderboard,
  onOpenHowToPlay,
  onOpenSettings,
  onOpenAdmin,
  onToggleMusic,
}) => {
  const [attractActive, setAttractActive] = useState(false);
  const theme = getArcadeThemeMeta(themeId);

  // 60-second idle Attract Mode (only active on Main Menu when modal is closed)
  useEffect(() => {
    if (isSettingsOpen) {
      setAttractActive(false);
      return;
    }

    let timeoutId = window.setTimeout(() => {
      setAttractActive(true);
    }, IDLE_ATTRACT_MS);

    const resetIdleTimer = () => {
      window.clearTimeout(timeoutId);
      setAttractActive((prev) => (prev ? false : prev));
      timeoutId = window.setTimeout(() => {
        setAttractActive(true);
      }, IDLE_ATTRACT_MS);
    };

    const events = ['pointerdown', 'touchstart', 'keydown', 'mousemove'] as const;
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));

    return () => {
      window.clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [isSettingsOpen]);

  return (
    <>
      <ThemeBackdrop themeId={theme.id} showHorizonScenery>
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-4 sm:py-6 flex flex-col justify-between gap-4">
          {/* Arcade Header */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {branding.logoDataUrl ? (
                <img
                  src={branding.logoDataUrl}
                  alt={branding.centerName}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-contain bg-white p-1 border-2 border-white/70 shadow-md shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-blue-600 border-2 border-yellow-300 shadow-md flex items-center justify-center shrink-0">
                  <Flag className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-base sm:text-xl font-black text-white truncate leading-tight">
                  {branding.centerName || 'English Buzzer Racing'}
                </div>
                <div className="text-xs font-bold text-white/80 truncate">
                  {branding.eventName} · {theme.label}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleMusic();
                  soundEngine.playTapConfirm();
                }}
                className="p-2.5 rounded-2xl bg-slate-900/75 hover:bg-slate-900 border-2 border-white/30 text-white transition cursor-pointer"
                aria-label={audioPrefs.musicEnabled ? 'Mute music' : 'Unmute music'}
                title={audioPrefs.musicEnabled ? 'Music On' : 'Music Off'}
              >
                {audioPrefs.musicEnabled ? (
                  <Volume2 className="w-5 h-5 text-yellow-300" />
                ) : (
                  <VolumeX className="w-5 h-5 text-rose-300" />
                )}
              </button>
            </div>
          </div>

          {/* Center Game Title + Illustrated Arcade Menu Grid */}
          <div className="flex-1 flex flex-col justify-center gap-5 sm:gap-6 my-auto animate-arcade-in">
            <div className="text-center">
              <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.75)] tracking-tight text-balance">
                ENGLISH <span className="text-yellow-300">BUZZER</span> RACING
              </h1>
              <p className="text-sm sm:text-base font-extrabold text-white/90 mt-1">
                Think Fast. Answer Right. Race to Win!
              </p>
            </div>

            {/* 4 Large Illustrated Arcade Action Cards (Play Game Focal Anchor + 3 Secondary) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Primary Anchor: PLAY GAME */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playSelectMode();
                  onPlayGame();
                }}
                className="lg:col-span-6 group rounded-3xl bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-950 border-4 border-white shadow-[0_8px_0_#B45309,0_18px_30px_rgba(0,0,0,0.35)] p-5 sm:p-7 flex flex-col justify-between gap-4 text-left hover:brightness-105 active:translate-y-1 active:shadow-[0_4px_0_#B45309] transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-amber-950/80">
                      2–4 Players Tabletop
                    </div>
                    <div className="text-3xl sm:text-4xl font-black tracking-tight mt-0.5">
                      PLAY GAME
                    </div>
                    <p className="text-sm font-extrabold text-slate-900/85 mt-1">
                      Pick your track, customize racers & start the race!
                    </p>
                  </div>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-950 text-yellow-300 flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                    <Play className="w-8 h-8 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Illustrated Mini Track Inside Play Card */}
                <div
                  className="w-full h-20 rounded-2xl border-2 border-slate-950/30 relative overflow-hidden flex items-center justify-between px-4"
                  style={{ backgroundColor: theme.trackAsphalt }}
                >
                  <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/30" />
                  <div className="flex items-center gap-3 relative z-10">
                    <CarSprite
                      styleId="formula"
                      colorHex={PLAYER_COLORS[0].hex}
                      darkHex={PLAYER_COLORS[0].darkHex}
                      lightHex={PLAYER_COLORS[0].lightHex}
                      mapId={theme.id}
                      isMoving
                      isNitro
                      className="w-20 h-12"
                    />
                    <CarSprite
                      styleId="kart"
                      colorHex={PLAYER_COLORS[1].hex}
                      darkHex={PLAYER_COLORS[1].darkHex}
                      lightHex={PLAYER_COLORS[1].lightHex}
                      mapId={theme.id}
                      isMoving
                      className="w-18 h-11"
                    />
                  </div>
                  <div className="h-full w-3 checkered-strip relative z-10" />
                </div>
              </button>

              {/* Right Column: LEADERBOARD, HOW TO PLAY, SETTINGS */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTapConfirm();
                    onOpenLeaderboard();
                  }}
                  className="rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-3 border-sky-200 shadow-[0_6px_0_#1E3A8A] p-4 sm:px-6 flex items-center justify-between gap-4 text-left hover:brightness-110 active:translate-y-1 active:shadow-[0_3px_0_#1E3A8A] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-yellow-300 text-slate-950 flex items-center justify-center shadow shrink-0">
                      <Trophy className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-lg sm:text-xl font-black truncate">LEADERBOARD</div>
                      <div className="text-xs font-bold text-sky-100 truncate">
                        Top racers & champion podiums
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTapConfirm();
                    onOpenHowToPlay();
                  }}
                  className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-3 border-emerald-200 shadow-[0_6px_0_#065F46] p-4 sm:px-6 flex items-center justify-between gap-4 text-left hover:brightness-110 active:translate-y-1 active:shadow-[0_3px_0_#065F46] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white text-emerald-700 flex items-center justify-center shadow shrink-0">
                      <BookOpen className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-lg sm:text-xl font-black truncate">HOW TO PLAY</div>
                      <div className="text-xs font-bold text-emerald-100 truncate">
                        4 easy racing rules for kids
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTapConfirm();
                    onOpenSettings();
                  }}
                  className="rounded-3xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border-3 border-purple-200 shadow-[0_6px_0_#581C87] p-4 sm:px-6 flex items-center justify-between gap-4 text-left hover:brightness-110 active:translate-y-1 active:shadow-[0_3px_0_#581C87] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white text-purple-700 flex items-center justify-center shadow shrink-0">
                      <Settings className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-lg sm:text-xl font-black truncate">SETTINGS</div>
                      <div className="text-xs font-bold text-purple-100 truncate flex items-center gap-1.5">
                        <Music className="w-3.5 h-3.5 shrink-0" />
                        <span>Music, SFX & theme preview</span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Discreet Corner Admin Button */}
          <div className="flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenAdmin();
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-950/45 hover:bg-slate-950/75 border border-white/20 text-white/75 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              aria-label="Open admin console"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </ThemeBackdrop>

      {attractActive && (
        <AttractModeOverlay
          maps={maps}
          branding={branding}
          onDismiss={() => setAttractActive(false)}
        />
      )}
    </>
  );
};
