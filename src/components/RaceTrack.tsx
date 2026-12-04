import React from 'react';
import { Flame, Sparkles } from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { MapId, PlayerState, RacingMap } from '../types/game';
import { CarSprite } from './CarSprite';
import { AmbientMapParticles, TrackScenicEdge } from './ThemedArenaScenery';

interface RaceTrackProps {
  players: PlayerState[];
  trackLength: number;
  racingMap: RacingMap;
  activePlayerId: number | null;
  winnerId?: number | null;
}

interface TrackSurfaceTheme {
  frameBg: string;
  frameBorder: string;
  surfaceBackground: string;
  laneDividerColor: string;
  barrierStyle: React.CSSProperties;
  medianBg: string;
  infoPodBg: string;
  infoPodText: string;
  infoPodSubText: string;
  progressTrackBg: string;
  startLineColor: string;
}

function getTrackSurfaceTheme(mapId: MapId | string): TrackSurfaceTheme {
  switch (mapId) {
    case 'christmas':
      return {
        frameBg: '#E0F2FE',
        frameBorder: '#B91C1C',
        surfaceBackground:
          'linear-gradient(180deg, #F8FAFC 0%, #DBEAFE 32%, #E0F2FE 68%, #F8FAFC 100%)',
        laneDividerColor: 'rgba(59, 130, 246, 0.35)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(125deg, #DC2626 0px, #DC2626 14px, #FFFFFF 14px, #FFFFFF 28px)',
        },
        medianBg: '#EFF6FF',
        infoPodBg: 'bg-white/95 border-red-200',
        infoPodText: 'text-slate-900',
        infoPodSubText: 'text-sky-700',
        progressTrackBg: 'bg-sky-200/80',
        startLineColor: '#16A34A',
      };
    case 'halloween':
      return {
        frameBg: '#3B0764',
        frameBorder: '#F97316',
        surfaceBackground:
          'linear-gradient(180deg, #581C87 0%, #4C1D95 50%, #3B0764 100%)',
        laneDividerColor: 'rgba(251, 146, 60, 0.45)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(90deg, #F97316 0px, #F97316 18px, #1E1B4B 18px, #1E1B4B 36px)',
        },
        medianBg: '#2E1065',
        infoPodBg: 'bg-indigo-950/95 border-orange-500/60',
        infoPodText: 'text-white',
        infoPodSubText: 'text-orange-300',
        progressTrackBg: 'bg-purple-900',
        startLineColor: '#F97316',
      };
    case 'jungle':
      return {
        frameBg: '#14532D',
        frameBorder: '#15803D',
        surfaceBackground:
          'repeating-linear-gradient(90deg, #D97706 0px, #D97706 24px, #B45309 24px, #B45309 27px)',
        laneDividerColor: 'rgba(254, 240, 138, 0.48)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(90deg, #22C55E 0px, #22C55E 20px, #FEF08A 20px, #FEF08A 36px)',
        },
        medianBg: '#15803D',
        infoPodBg: 'bg-emerald-950/92 border-lime-400/50',
        infoPodText: 'text-white',
        infoPodSubText: 'text-lime-300',
        progressTrackBg: 'bg-emerald-900',
        startLineColor: '#FEF08A',
      };
    case 'space':
      return {
        frameBg: '#0F172A',
        frameBorder: '#38BDF8',
        surfaceBackground:
          'linear-gradient(180deg, #1E1B4B 0%, #0F172A 50%, #1E1B4B 100%)',
        laneDividerColor: 'rgba(56, 189, 248, 0.45)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(90deg, #38BDF8 0px, #38BDF8 18px, #EC4899 18px, #EC4899 36px)',
        },
        medianBg: '#090D1F',
        infoPodBg: 'bg-slate-900/95 border-sky-400/50',
        infoPodText: 'text-white',
        infoPodSubText: 'text-sky-300',
        progressTrackBg: 'bg-slate-800',
        startLineColor: '#38BDF8',
      };
    case 'ocean':
      return {
        frameBg: '#0284C7',
        frameBorder: '#0E7490',
        surfaceBackground:
          'linear-gradient(180deg, #38BDF8 0%, #0EA5E9 50%, #0284C7 100%)',
        laneDividerColor: 'rgba(255, 255, 255, 0.5)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(90deg, #FDE68A 0px, #FDE68A 20px, #22D3EE 20px, #22D3EE 40px)',
        },
        medianBg: '#0369A1',
        infoPodBg: 'bg-sky-950/90 border-cyan-300/60',
        infoPodText: 'text-white',
        infoPodSubText: 'text-cyan-200',
        progressTrackBg: 'bg-sky-900',
        startLineColor: '#FDE047',
      };
    default:
      return {
        frameBg: '#334155',
        frameBorder: '#0F172A',
        surfaceBackground:
          'linear-gradient(180deg, #475569 0%, #334155 50%, #475569 100%)',
        laneDividerColor: 'rgba(255, 255, 255, 0.42)',
        barrierStyle: {
          backgroundImage:
            'repeating-linear-gradient(90deg, #EF4444 0px, #EF4444 20px, #FFFFFF 20px, #FFFFFF 40px)',
        },
        medianBg: '#1E293B',
        infoPodBg: 'bg-slate-900/95 border-slate-600',
        infoPodText: 'text-white',
        infoPodSubText: 'text-amber-300',
        progressTrackBg: 'bg-slate-700',
        startLineColor: '#22C55E',
      };
  }
}

const StartGateMarker: React.FC<{ mapId: string; isTop: boolean }> = ({ mapId, isTop }) => {
  const isChristmas = mapId === 'christmas';
  return (
    <div
      className={`absolute top-0 bottom-0 w-3 flex flex-col items-center justify-between py-0.5 z-10 pointer-events-none ${
        isTop ? 'right-1.5 rotate-180' : 'left-1.5'
      }`}
      aria-hidden="true"
    >
      <div
        className={`w-2.5 h-2.5 rounded-full border border-slate-900 shadow-xs ${
          isChristmas ? 'bg-emerald-500 ring-2 ring-amber-300' : 'bg-emerald-400'
        }`}
      />
      <div
        className="w-1 flex-1 my-0.5 rounded-full"
        style={{
          background: isChristmas
            ? 'repeating-linear-gradient(180deg, #16A34A 0px, #16A34A 4px, #FFFFFF 4px, #FFFFFF 8px)'
            : 'rgba(255,255,255,0.85)',
        }}
      />
      <div className="text-[7px] font-black uppercase tracking-tighter px-0.5 rounded bg-emerald-600 text-white leading-tight">
        GO
      </div>
    </div>
  );
};

const FinishGateMarker: React.FC<{ mapId: string; isTop: boolean; isWinner: boolean }> = ({
  mapId,
  isTop,
  isWinner,
}) => {
  const isChristmas = mapId === 'christmas';
  return (
    <div
      className={`absolute top-0 bottom-0 w-4 sm:w-5 z-10 pointer-events-none flex flex-col items-center justify-between ${
        isTop ? 'left-1 rotate-180' : 'right-1'
      } ${isWinner ? 'ring-2 ring-amber-400 animate-pulse' : ''}`}
      aria-hidden="true"
    >
      {isChristmas ? (
        <>
          {/* Festive Christmas Arch Cap */}
          <div className="w-full h-2.5 bg-red-600 border-b border-amber-300 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
          </div>
          <div
            className="w-3.5 flex-1"
            style={{
              backgroundImage:
                'conic-gradient(#B91C1C 90deg, #FFFFFF 90deg 180deg, #16A34A 180deg 270deg, #FFFFFF 270deg)',
              backgroundSize: '8px 8px',
            }}
          />
          <div className="w-full h-2 bg-emerald-600 border-t border-amber-300" />
        </>
      ) : (
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'conic-gradient(#0F172A 90deg, #FFFFFF 90deg 180deg, #0F172A 180deg 270deg, #FFFFFF 270deg)',
            backgroundSize: '8px 8px',
          }}
        />
      )}
    </div>
  );
};

export const RaceTrack: React.FC<RaceTrackProps> = ({
  players,
  trackLength,
  racingMap,
  activePlayerId,
  winnerId = null,
}) => {
  const now = Date.now();
  const mapId = racingMap.id || 'classic';
  const theme = getTrackSurfaceTheme(mapId);

  const rankedIds = [...players]
    .sort((a, b) => {
      if (b.position !== a.position) return b.position - a.position;
      if (b.score !== a.score) return b.score - a.score;
      return b.correctCount - a.correctCount;
    })
    .map((p) => p.id);

  const topPlayers = players.filter((p) => p.seatingSide === 'top');
  const bottomPlayers = players.filter((p) => p.seatingSide !== 'top');

  const renderLane = (player: PlayerState, idx: number, isTop: boolean) => {
    const color = PLAYER_COLORS.find((c) => c.id === player.colorId) || PLAYER_COLORS[idx];
    const rank = rankedIds.indexOf(player.id) + 1;
    const progressPct = Math.min(100, Math.max(0, (player.position / trackLength) * 100));
    const isMoving = now - player.lastMovedAt < 1300;
    const isTurn = activePlayerId === player.id;
    const isWinner = winnerId === player.id || player.position >= trackLength;

    const infoPod = (
      <div
        className={`w-28 sm:w-36 h-full border px-2 py-1 flex flex-col justify-center gap-0.5 shrink-0 z-20 ${
          theme.infoPodBg
        } ${isTop ? 'rotate-180 border-l-2' : 'border-r-2'}`}
        style={{
          borderColor: isTurn ? color.hex : undefined,
        }}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <span
              className={`w-4 h-4 sm:w-5 sm:h-5 rounded-md text-[9px] sm:text-[10px] font-black flex items-center justify-center shrink-0 ${
                rank === 1
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-700 text-white'
              }`}
            >
              #{rank}
            </span>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
              style={{ backgroundColor: color.hex }}
            />
            <span className={`text-[11px] sm:text-xs font-black truncate ${theme.infoPodText}`}>
              {player.nickname.trim() || `P${player.id}`}
            </span>
          </div>
          {player.streak >= 1 && (
            <Flame className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0" />
          )}
        </div>

        {/* Score + Compact Progress Bar */}
        <div className="flex items-center justify-between gap-1.5">
          <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${theme.progressTrackBg}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%`, backgroundColor: color.hex }}
            />
          </div>
          <span className={`text-[9px] sm:text-[10px] font-black tabular-nums shrink-0 ${theme.infoPodSubText}`}>
            {player.position}/{trackLength} · {player.score}pt
          </span>
        </div>
      </div>
    );

    const trackSurface = (
      <div
        className="relative flex-1 h-full overflow-hidden"
        style={{ background: theme.surfaceBackground }}
      >
        {/* Snow / Tire-Groove / Dashed Center Line per Lane */}
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed pointer-events-none"
          style={{ borderColor: theme.laneDividerColor }}
        />

        {/* Christmas snow patches along lane shoulder */}
        {mapId === 'christmas' && (
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-white/85 pointer-events-none"
            aria-hidden="true"
          />
        )}

        {/* Turn active lane highlight */}
        {isTurn && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: `${color.hex}18` }}
          />
        )}

        {/* Quarter distance ticks */}
        <div className="absolute inset-x-8 top-0 bottom-0 flex justify-between pointer-events-none">
          {[1, 2, 3].map((m) => (
            <div
              key={m}
              className="h-full w-px opacity-30"
              style={{
                backgroundColor: mapId === 'christmas' ? '#60A5FA' : '#FFFFFF',
              }}
            />
          ))}
        </div>

        {/* Start & Finish Gates */}
        <StartGateMarker mapId={mapId} isTop={isTop} />
        <FinishGateMarker mapId={mapId} isTop={isTop} isWinner={isWinner} />

        {/* Symmetrical Car Travel Rail */}
        <div className="absolute inset-y-0 left-5 right-6 pointer-events-none">
          <div
            className="absolute top-1/2 z-20 flex items-center transition-all duration-900 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={
              isTop
                ? {
                    right: `${progressPct}%`,
                    transform: `translate(${progressPct}%, -50%)`,
                  }
                : {
                    left: `${progressPct}%`,
                    transform: `translate(-${progressPct}%, -50%)`,
                  }
            }
          >
            <div className={isTop ? 'rotate-180 flex items-center' : 'flex items-center'}>
              <CarSprite
                styleId={player.carStyle}
                colorHex={color.hex}
                darkHex={color.darkHex}
                lightHex={color.lightHex}
                mapId={mapId}
                isMoving={isMoving}
                isNitro={player.justNitros && isMoving}
                className={
                  players.length >= 4
                    ? 'w-14 h-8 sm:w-18 sm:h-10 [@media(max-height:760px)]:w-12 [@media(max-height:760px)]:h-7'
                    : 'w-16 h-9 sm:w-22 sm:h-12 [@media(max-height:760px)]:w-14 [@media(max-height:760px)]:h-8'
                }
              />
              {player.justNitros && isMoving && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black shadow animate-bounce whitespace-nowrap">
                  NITRO!
                </span>
              )}
              {isWinner && (
                <Sparkles className="w-4 h-4 text-amber-400 ml-1 animate-spin" />
              )}
            </div>
          </div>
        </div>
      </div>
    );

    return (
      <div
        key={player.id}
        className="flex-1 min-h-0 flex items-stretch overflow-hidden relative"
      >
        {isTop ? (
          <>
            {trackSurface}
            {infoPod}
          </>
        ) : (
          <>
            {infoPod}
            {trackSurface}
          </>
        )}
      </div>
    );
  };

  return (
    <div
      className="w-full flex-1 min-h-0 rounded-2xl overflow-hidden border-2 shadow-lg relative flex flex-col"
      style={{ borderColor: theme.frameBorder, backgroundColor: theme.frameBg }}
    >
      {/* Subtle GPU-friendly ambient snowfall / particles */}
      <AmbientMapParticles mapId={mapId} />

      {/* Top Scenic Diorama (Rotated 180deg for Top-Seated Players) */}
      <TrackScenicEdge mapId={mapId} rotated={true} />

      {/* Top Candy-Cane / Map Barrier */}
      <div className="h-2 [@media(max-height:760px)]:h-1.5 w-full shrink-0 relative z-10" style={theme.barrierStyle} />

      {/* Symmetrical Top-Facing Lanes */}
      <div
        className="min-h-0 flex flex-col divide-y divide-slate-400/35 relative z-10"
        style={{ flexGrow: Math.max(1, topPlayers.length), flexBasis: 0 }}
      >
        {topPlayers.map((p, idx) => renderLane(p, idx, true))}
      </div>

      {/* Center Median Strip Dividing Opposite Table Sides */}
      <div
        className="h-2.5 [@media(max-height:760px)]:h-1.5 w-full shrink-0 relative z-10 flex items-center justify-around px-6 border-y border-black/15"
        style={{ backgroundColor: theme.medianBg }}
      >
        <div className="w-full h-1 rounded-full opacity-90" style={theme.barrierStyle} />
      </div>

      {/* Symmetrical Bottom-Facing Lanes */}
      <div
        className="min-h-0 flex flex-col divide-y divide-slate-400/35 relative z-10"
        style={{ flexGrow: Math.max(1, bottomPlayers.length), flexBasis: 0 }}
      >
        {bottomPlayers.map((p, idx) => renderLane(p, idx + topPlayers.length, false))}
      </div>

      {/* Bottom Candy-Cane / Map Barrier */}
      <div className="h-2 [@media(max-height:760px)]:h-1.5 w-full shrink-0 relative z-10" style={theme.barrierStyle} />

      {/* Bottom Scenic Diorama (Upright for Bottom-Seated Players) */}
      <TrackScenicEdge mapId={mapId} rotated={false} />
    </div>
  );
};
