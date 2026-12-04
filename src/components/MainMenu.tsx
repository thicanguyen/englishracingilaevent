import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Music,
  Play,
  Settings,
  ShieldCheck,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getThemeWorld } from '../constants/themeWorlds';
import { AudioPreferences, EventBranding, MapId, RacingMap } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AttractModeOverlay } from './AttractModeOverlay';
import { IlaLogo } from './IlaLogo';
import { ThemeBackdrop } from './ThemeBackdrop';
import { WorldShowcaseStage } from './WorldSceneLayers';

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
  const world = getThemeWorld(themeId);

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
      <ThemeBackdrop themeId={world.id} showHorizonScenery artworkOpacity={0.68}>
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-4 sm:py-5 flex flex-col justify-between gap-3.5">
          {/* Header with Official ILA 30 Years Logo */}
          <header className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <IlaLogo customLogoUrl={branding.logoDataUrl} size="lg" />
              <div className="min-w-0 hidden sm:block">
                <div className="text-base sm:text-lg font-black text-white truncate drop-shadow">
                  ILA ENGLISH BUZZER RACING
                </div>
                <div className="text-xs font-bold text-yellow-200 truncate drop-shadow">
                  {branding.eventName} · {world.label}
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
                className="p-2.5 rounded-2xl bg-slate-950/75 hover:bg-slate-950 border-2 border-white/35 text-white transition cursor-pointer shadow-md"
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
          </header>

          {/* Main Title + Play World Showcase + Secondary Actions */}
          <div className="flex-1 flex flex-col justify-center gap-4 my-auto animate-arcade-in">
            <div className="text-center">
              <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.8)] tracking-tight text-balance">
                ILA ENGLISH <span className="text-yellow-300">BUZZER</span> RACING
              </h1>
              <p className="text-sm sm:text-base font-extrabold text-white/95 drop-shadow mt-1">
                Think Fast. Answer Right. Race to Win!
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Primary Focal Anchor: PLAY GAME with Large Animated World Racing Scene */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playSelectMode();
                  onPlayGame();
                }}
                className="lg:col-span-7 group rounded-3xl bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-950 border-4 border-white shadow-[0_8px_0_#B45309,0_20px_35px_rgba(0,0,0,0.4)] p-4 sm:p-5 flex flex-col justify-between gap-3.5 text-left hover:brightness-105 active:translate-y-1 active:shadow-[0_4px_0_#B45309] transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-amber-950/85">
                      {world.worldSubtitle} · 2–4 Players
                    </div>
                    <div className="text-3xl sm:text-4xl font-black tracking-tight mt-0.5 leading-none">
                      PLAY GAME
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900/85 mt-1">
                      Choose your track, customize racers & start the race!
                    </p>
                  </div>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-950 text-yellow-300 flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                    <Play className="w-8 h-8 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Large Animated Racing Scene Featuring Active Map World */}
                <WorldShowcaseStage
                  mapId={world.id}
                  heightClass="h-44 sm:h-52"
                  showTrackLabel
                  className="border-3 border-slate-950/35 shadow-inner"
                />
              </button>

              {/* Right Column: LEADERBOARD, HOW TO PLAY, SETTINGS */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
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
                        <span>Music, SFX & world theme</span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Discreet Corner Admin Button */}
          <div className="flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenAdmin();
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-950/55 hover:bg-slate-950/85 border border-white/25 text-white/80 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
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
