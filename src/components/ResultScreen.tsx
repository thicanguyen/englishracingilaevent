import React from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CloudCheck,
  CloudOff,
  Flame,
  Home,
  Loader2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { getThemeWorld } from '../constants/themeWorlds';
import { EventBranding, PlayerState, RacingMap } from '../types/game';
import { CarSprite } from './CarSprite';
import { ConfettiCanvas } from './ConfettiCanvas';
import { IlaLogo } from './IlaLogo';

const TROPHY_BADGE_SRC = '/src/assets/images/trophy_podium_badge_1796372896698.jpg';

export type ResultSyncState = 'syncing' | 'synced' | 'pending' | 'failed';

interface ResultScreenProps {
  players: PlayerState[];
  trackLength: number;
  racingMap: RacingMap;
  branding: EventBranding;
  syncStatus: ResultSyncState;
  syncError?: string | null;
  onRetrySync?: () => void;
  onPlayAgain: () => void;
  onNewMatch: () => void;
  onHome: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  players,
  trackLength,
  racingMap,
  branding,
  syncStatus,
  syncError,
  onRetrySync,
  onPlayAgain,
  onNewMatch,
  onHome,
}) => {
  const sorted = [...players].sort((a, b) => {
    if (b.position !== a.position) return b.position - a.position;
    if (b.score !== a.score) return b.score - a.score;
    return b.correctCount - a.correctCount;
  });

  const winner = sorted[0];
  const winnerColor = PLAYER_COLORS.find((c) => c.id === winner.colorId) || PLAYER_COLORS[0];

  const rankLabel = (idx: number) => {
    if (idx === 0) return '1st Place';
    if (idx === 1) return '2nd Place';
    if (idx === 2) return '3rd Place';
    return '4th Place';
  };

  const world = getThemeWorld(racingMap.id);

  return (
    <div
      className={`min-h-dvh w-full bg-gradient-to-b ${world.skyGradient} flex flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden`}
    >
      <img
        src={world.backgroundImage}
        alt=""
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
        referrerPolicy="no-referrer"
      />
      <ConfettiCanvas mapId={racingMap.id} />

      <div className="relative z-30 w-full max-w-5xl bg-white rounded-3xl shadow-2xl border-4 border-white/80 p-5 md:p-7 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-4 border-amber-400 shadow-lg shrink-0 bg-blue-900 flex items-center justify-center">
              <img
                src={TROPHY_BADGE_SRC}
                alt="Championship Trophy"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-black tracking-wider text-amber-600 uppercase">
                <span>{branding.eventName} · {racingMap.name}</span>
                {syncStatus === 'syncing' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-blue-700 normal-case">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Saving match results...
                  </span>
                )}
                {syncStatus === 'synced' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700 normal-case">
                    <CloudCheck className="w-3.5 h-3.5" />
                    Saved successfully
                  </span>
                )}
                {syncStatus === 'pending' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-amber-800 normal-case">
                    <CloudOff className="w-3.5 h-3.5" />
                    Pending synchronization
                  </span>
                )}
                {syncStatus === 'failed' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-rose-700 normal-case">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Failed — retry required
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-4xl font-black text-slate-900 leading-tight mt-0.5">
                {winner.nickname} Wins!
              </h1>
              <p className="text-sm font-bold text-slate-600 mt-1">
                {winner.score} pts · {winner.correctCount} correct answers · {winner.position}/{trackLength} spaces
              </p>
              {syncStatus === 'failed' && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-800">
                  <span>{syncError || 'Could not save match to database.'}</span>
                  {onRetrySync && (
                    <button
                      type="button"
                      onClick={onRetrySync}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-white hover:bg-rose-700 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Sync
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 shrink-0">
            <IlaLogo
              customLogoUrl={branding.logoDataUrl}
              size="md"
              className="border border-slate-200 shadow-sm"
            />
            <div
              className="px-5 py-3 rounded-2xl flex items-center gap-3 border-2 shadow-sm shrink-0"
              style={{ borderColor: winnerColor.hex, backgroundColor: `${winnerColor.lightHex}80` }}
            >
              <CarSprite
                styleId={winner.carStyle}
                colorHex={winnerColor.hex}
                darkHex={winnerColor.darkHex}
                lightHex={winnerColor.lightHex}
                mapId={racingMap.id}
                isMoving
                isNitro
                className="w-20 h-12"
              />
              <Trophy className="w-8 h-8 text-amber-500" />
            </div>
          </div>
        </div>

        {/* Podium Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {sorted.map((player, idx) => {
            const c = PLAYER_COLORS.find((col) => col.id === player.colorId) || PLAYER_COLORS[idx];
            const isFirst = idx === 0;
            return (
              <div
                key={player.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                  isFirst
                    ? 'bg-amber-50/70 border-amber-400 shadow-md'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                      isFirst
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-900'
                        : idx === 2
                        ? 'bg-orange-200 text-orange-950'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {rankLabel(idx)}
                  </span>
                  {isFirst && <Award className="w-5 h-5 text-amber-500" />}
                </div>

                <div className="flex items-center gap-3">
                  <CarSprite
                    styleId={player.carStyle}
                    colorHex={c.hex}
                    darkHex={c.darkHex}
                    lightHex={c.lightHex}
                    mapId={racingMap.id}
                    className="w-16 h-10 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-base font-black text-slate-900 truncate">
                      {player.nickname}
                    </div>
                    <div className="text-xs font-bold text-slate-500">
                      {player.score} pts · {c.name}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-200/80 text-center">
                  <div>
                    <div className="text-[10px] font-bold text-slate-500">Distance</div>
                    <div className="text-sm font-black text-slate-900 tabular-nums">
                      {player.position}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500">Correct</div>
                    <div className="text-sm font-black text-emerald-700 tabular-nums inline-flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {player.correctCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500">Nitros</div>
                    <div className="text-sm font-black text-amber-600 tabular-nums inline-flex items-center justify-center gap-0.5">
                      <Flame className="w-3.5 h-3.5" />
                      {player.nitroTriggeredCount}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            style={{ backgroundColor: branding.brandColor }}
            className="py-3.5 px-5 rounded-2xl text-white font-black text-base shadow-md hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            PLAY AGAIN
          </button>

          <button
            type="button"
            onClick={onNewMatch}
            className="py-3.5 px-5 rounded-2xl bg-slate-900 text-white font-black text-base shadow-md hover:bg-slate-800 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-5 h-5" />
            NEW MATCH
          </button>

          <button
            type="button"
            onClick={onHome}
            className="py-3.5 px-5 rounded-2xl border-2 border-slate-300 bg-white text-slate-800 font-black text-base hover:bg-slate-50 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            HOME
          </button>
        </div>
      </div>
    </div>
  );
};
