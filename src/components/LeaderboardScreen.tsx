import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, Play, Trophy } from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { offlineDb } from '../services/offlineDb';
import { CarStyleId, Difficulty, EventBranding, MapId, RacingMap } from '../types/game';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop } from './ThemeBackdrop';

interface LeaderboardEntry {
  id: string;
  nickname: string;
  player_color: string;
  car_type: string;
  final_score: number;
  correct_answers: number;
  final_distance: number;
  difficulty: Difficulty;
  map_id: string;
  event_id: string;
  completed_at: string;
}

interface LeaderboardScreenProps {
  themeId: MapId | string;
  branding: EventBranding;
  maps: RacingMap[];
  onBack: () => void;
  onPlayNow: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  themeId,
  branding,
  maps,
  onBack,
  onPlayNow,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scope, setScope] = useState<'all' | 'today' | 'event'>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');

  useEffect(() => {
    let cancelled = false;
    async function loadBoard() {
      setLoading(true);
      const localMatches = await offlineDb.getLocalMatches();
      const localEntries: LeaderboardEntry[] = localMatches.flatMap((m) =>
        m.players.map((p) => ({
          id: `${m.id}-${p.id}`,
          nickname: p.nickname,
          player_color: p.player_color,
          car_type: p.car_type,
          final_score: p.final_score,
          correct_answers: p.correct_answers,
          final_distance: p.final_distance,
          difficulty: m.difficulty,
          map_id: m.map_id,
          event_id: m.event_id,
          completed_at: m.completed_at,
        }))
      );

      let remoteEntries: LeaderboardEntry[] = [];
      if (isSupabaseConfigured && supabase && navigator.onLine) {
        try {
          const { data, error } = await supabase.rpc('public_leaderboard');
          if (!error && Array.isArray(data)) {
            remoteEntries = data.map((row: Record<string, unknown>) => ({
              id: `${String(row.match_id || '')}-${String(row.id || '')}`,
              nickname: String(row.nickname || 'Racer'),
              player_color: String(row.player_color || 'red'),
              car_type: String(row.car_type || 'kart'),
              final_score: Number(row.final_score || 0),
              correct_answers: Number(row.correct_answers || 0),
              final_distance: Number(row.final_distance || 0),
              difficulty: (row.difficulty as Difficulty) || 'easy',
              map_id: String(row.map_id || 'classic'),
              event_id: String(row.event_id || ''),
              completed_at: String(row.completed_at || new Date().toISOString()),
            }));
          }
        } catch {
          // Offline fallback
        }
      }

      const seen = new Set(remoteEntries.map((r) => r.id));
      const merged = [
        ...remoteEntries,
        ...localEntries.filter((l) => !seen.has(l.id)),
      ].sort((a, b) => {
        if (b.final_score !== a.final_score) return b.final_score - a.final_score;
        if (b.final_distance !== a.final_distance) return b.final_distance - a.final_distance;
        return b.correct_answers - a.correct_answers;
      });

      if (!cancelled) {
        setEntries(merged);
        setLoading(false);
      }
    }
    loadBoard();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const localDay = (iso: string) => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
    };
    const todayLocal = localDay(new Date().toISOString());
    return entries.filter((item) => {
      if (diffFilter !== 'all' && item.difficulty !== diffFilter) return false;
      if (scope === 'today' && localDay(item.completed_at) !== todayLocal) return false;
      if (scope === 'event' && branding.eventId && item.event_id !== branding.eventId) return false;
      return true;
    });
  }, [branding.eventId, diffFilter, entries, scope]);

  const topThree = filtered.slice(0, 3);
  const restRows = filtered.slice(3, 25);

  return (
    <ThemeBackdrop themeId={themeId} showHorizonScenery={false}>
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4 min-h-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border-2 border-white/30 text-white font-black text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-center">
            <h1 className="text-2xl sm:text-4xl font-black text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.7)] flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-yellow-300" />
              <span>HALL OF CHAMPIONS</span>
            </h1>
            <p className="text-xs sm:text-sm font-bold text-white/85">
              {branding.eventName} · Fastest Racers
            </p>
          </div>

          <button
            type="button"
            onClick={onPlayNow}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 font-black text-sm border-2 border-white shadow-[0_4px_0_#B45309] hover:brightness-105 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Race Now</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-2xl border border-white/15">
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: 'today', label: 'Today' },
                { id: 'event', label: 'This Event' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                  scope === tab.id
                    ? 'bg-yellow-300 text-slate-950 shadow'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-2xl border border-white/15">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition cursor-pointer ${
                  diffFilter === d
                    ? 'bg-white text-slate-950 shadow'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {d === 'all' ? 'All Levels' : d}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 flex flex-col gap-4 overflow-y-auto pr-1 animate-arcade-in">
          {loading ? (
            <div className="flex-1 rounded-3xl bg-slate-900/80 border-2 border-white/20 flex items-center justify-center p-10 text-sm font-bold text-white/80">
              Loading champions...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex-1 rounded-3xl bg-slate-900/80 border-2 border-white/20 flex flex-col items-center justify-center p-10 text-center gap-3">
              <Trophy className="w-12 h-12 text-yellow-300" />
              <div className="text-xl font-black text-white">No Races Finished Yet!</div>
              <p className="text-sm font-semibold text-white/75 max-w-md">
                Start a race and cross the checkered flag to claim 1st place on the leaderboard!
              </p>
              <button
                type="button"
                onClick={onPlayNow}
                className="mt-2 px-6 py-3 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 font-black text-sm border-2 border-white shadow-[0_4px_0_#B45309] cursor-pointer"
              >
                Start First Race
              </button>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 shrink-0">
                {topThree.map((entry, idx) => {
                  const col =
                    PLAYER_COLORS.find((c) => c.id === entry.player_color) ||
                    PLAYER_COLORS[idx];
                  const carStyle = (entry.car_type as CarStyleId) || 'kart';
                  const podiumStyle =
                    idx === 0
                      ? 'bg-gradient-to-b from-amber-400/30 to-slate-900/95 border-yellow-300'
                      : idx === 1
                      ? 'bg-gradient-to-b from-slate-300/20 to-slate-900/95 border-slate-300'
                      : 'bg-gradient-to-b from-orange-400/20 to-slate-900/95 border-orange-300';
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-3xl border-3 ${podiumStyle} p-4 flex flex-col justify-between gap-3 shadow-xl`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-black text-yellow-300 tabular-nums">
                          #{idx + 1} Place
                        </span>
                        {idx === 0 && <Award className="w-6 h-6 text-yellow-300" />}
                      </div>

                      <div className="flex items-center gap-3">
                        <CarSprite
                          styleId={carStyle}
                          colorHex={col.hex}
                          darkHex={col.darkHex}
                          lightHex={col.lightHex}
                          mapId={entry.map_id}
                          isMoving={idx === 0}
                          className="w-16 h-10 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-lg font-black text-white truncate">
                            {entry.nickname}
                          </div>
                          <div className="text-xs font-bold text-white/75 capitalize">
                            {entry.difficulty} · {maps.find((m) => m.id === entry.map_id)?.name || entry.map_id}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs font-black tabular-nums">
                        <span className="text-yellow-300 text-base">{entry.final_score} pts</span>
                        <span className="text-emerald-300">{entry.correct_answers} correct</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Remaining Ranks */}
              {restRows.length > 0 && (
                <div className="rounded-3xl bg-slate-900/85 border-2 border-white/20 overflow-hidden">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-950/70 text-white/75 border-b border-white/15">
                      <tr>
                        <th className="p-3 font-black">Rank</th>
                        <th className="p-3 font-black">Racer</th>
                        <th className="p-3 font-black">Score</th>
                        <th className="p-3 font-black">Correct</th>
                        <th className="p-3 font-black hidden sm:table-cell">Track</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {restRows.map((entry, rIdx) => (
                        <tr key={entry.id} className="hover:bg-white/5">
                          <td className="p-3 font-black text-yellow-300 tabular-nums">
                            #{rIdx + 4}
                          </td>
                          <td className="p-3 font-extrabold text-white">{entry.nickname}</td>
                          <td className="p-3 font-black text-sky-300 tabular-nums">
                            {entry.final_score} pts
                          </td>
                          <td className="p-3 font-bold text-emerald-300 tabular-nums">
                            {entry.correct_answers}
                          </td>
                          <td className="p-3 text-white/75 hidden sm:table-cell">
                            {maps.find((m) => m.id === entry.map_id)?.name || entry.map_id}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ThemeBackdrop>
  );
};
