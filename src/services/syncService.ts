import { DEFAULT_EVENTS, DEFAULT_MAPS } from '../constants/gameConfig';
import bundledQuestions from '../data/questions.json';
import {
  Difficulty,
  EventRecord,
  MatchSubmissionPayload,
  MatchSyncStatus,
  QuestionRecord,
  RacingMap,
} from '../types/game';
import { apiClient, LeaderboardApiEntry } from './apiClient';
import { offlineDb } from './offlineDb';

const BUNDLED_QUESTIONS: QuestionRecord[] = bundledQuestions as QuestionRecord[];

let activeFlushPromise: Promise<FlushSyncResult> | null = null;

export interface MatchSaveResult {
  status: MatchSyncStatus;
  synced: boolean;
  pendingCount: number;
  errorMessage: string | null;
}

export interface FlushSyncResult {
  syncedCount: number;
  failedCount: number;
  remainingCount: number;
  syncedMatchIds: string[];
  errors: string[];
}

export interface LeaderboardEntryItem {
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

function normalizeMatchPayload(payload: MatchSubmissionPayload): MatchSubmissionPayload {
  const startMs = Date.parse(payload.started_at);
  const endMs = Date.parse(payload.completed_at);
  const computedDuration =
    Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.max(0, Math.round((endMs - startMs) / 1000))
      : 0;

  return {
    ...payload,
    duration_seconds:
      typeof payload.duration_seconds === 'number' && payload.duration_seconds >= 0
        ? payload.duration_seconds
        : computedDuration,
    players: payload.players.map((p) => ({
      ...p,
      is_winner:
        typeof p.is_winner === 'boolean'
          ? p.is_winner
          : p.id === payload.winner_player_id || p.ranking === 1,
    })),
  };
}

function buildApiPayload(payload: MatchSubmissionPayload): Record<string, unknown> {
  const normalized = normalizeMatchPayload(payload);
  return {
    id: normalized.id,
    event_id: normalized.event_id,
    event_name: normalized.event_name || '',
    map_id: normalized.map_id,
    map_name: normalized.map_name || '',
    difficulty: normalized.difficulty,
    player_count: normalized.player_count,
    question_count: normalized.question_count,
    status: normalized.status,
    started_at: normalized.started_at,
    completed_at: normalized.completed_at,
    duration_seconds: normalized.duration_seconds ?? 0,
    winner_player_id: normalized.winner_player_id,
    players: normalized.players,
    answer_logs: normalized.answer_logs,
  };
}

function formatApiError(err: unknown): string {
  if (!err) return 'Failed to reach Cloudflare D1 database.';
  if (typeof err === 'string') return err;
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && 'message' in err) {
    return String((err as { message: unknown }).message || 'Database error');
  }
  return 'Failed to reach Cloudflare D1 database.';
}

export async function ensureInitialOfflineCache(): Promise<void> {
  const existingQ = await offlineDb.getCachedQuestions();
  if (existingQ.length === 0) {
    await offlineDb.saveCachedQuestions(BUNDLED_QUESTIONS, true);
  }
  const existingMaps = await offlineDb.getCachedMaps();
  if (existingMaps.length === 0) {
    await offlineDb.saveCachedMaps(DEFAULT_MAPS, true);
  }
  const existingEvents = await offlineDb.getCachedEvents();
  if (existingEvents.length === 0) {
    await offlineDb.saveCachedEvents(DEFAULT_EVENTS, true);
  }
}

export async function loadQuestionsWithOfflineFallback(): Promise<QuestionRecord[]> {
  await ensureInitialOfflineCache();
  if (navigator.onLine) {
    try {
      const res = await apiClient.getQuestions();
      if (Array.isArray(res.questions) && res.questions.length > 0) {
        await offlineDb.saveCachedQuestions(res.questions, true);
        return res.questions;
      }
    } catch {
      // Fallback to IndexedDB cache
    }
  }
  const cached = await offlineDb.getCachedQuestions();
  return cached.length > 0 ? cached : BUNDLED_QUESTIONS;
}

function mergeMapWithDefault(mapItem: RacingMap): RacingMap {
  const fallback = DEFAULT_MAPS.find((m) => m.id === mapItem.id);
  return {
    ...fallback,
    ...mapItem,
    preview_image: mapItem.preview_image || fallback?.preview_image || '',
    theme_config: {
      ...(fallback?.theme_config || DEFAULT_MAPS[0].theme_config),
      ...(mapItem.theme_config || {}),
    },
  } as RacingMap;
}

export async function loadMapsWithOfflineFallback(includeInactive = false): Promise<RacingMap[]> {
  await ensureInitialOfflineCache();
  if (navigator.onLine) {
    try {
      const res = await apiClient.getMaps(includeInactive);
      if (Array.isArray(res.maps) && res.maps.length > 0) {
        const merged = res.maps.map(mergeMapWithDefault);
        await offlineDb.saveCachedMaps(merged, true);
        return includeInactive ? merged : merged.filter((m) => m.is_active);
      }
    } catch {
      // Fallback to IndexedDB cache
    }
  }
  const cached = await offlineDb.getCachedMaps();
  const list = cached.length > 0 ? cached.map(mergeMapWithDefault) : DEFAULT_MAPS;
  return includeInactive ? list : list.filter((m) => m.is_active);
}

export async function loadEventsWithOfflineFallback(): Promise<EventRecord[]> {
  await ensureInitialOfflineCache();
  if (navigator.onLine) {
    try {
      const res = await apiClient.getEvents();
      if (Array.isArray(res.events) && res.events.length > 0) {
        await offlineDb.saveCachedEvents(res.events, true);
        return res.events;
      }
    } catch {
      // Fallback to IndexedDB cache
    }
  }
  const cached = await offlineDb.getCachedEvents();
  return cached.length > 0 ? cached : DEFAULT_EVENTS;
}

export async function loadPublicLeaderboardWithOfflineFallback(): Promise<LeaderboardEntryItem[]> {
  const localMatches = await offlineDb.getLocalMatches();
  const localEntries: LeaderboardEntryItem[] = localMatches.flatMap((m) =>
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

  let remoteEntries: LeaderboardEntryItem[] = [];
  if (navigator.onLine) {
    try {
      const res = await apiClient.getLeaderboard();
      if (Array.isArray(res.entries)) {
        remoteEntries = res.entries.map((row: LeaderboardApiEntry) => ({
          id: `${row.match_id}-${row.id}`,
          nickname: row.nickname || 'Racer',
          player_color: row.player_color || 'red',
          car_type: row.car_type || 'kart',
          final_score: Number(row.final_score || 0),
          correct_answers: Number(row.correct_answers || 0),
          final_distance: Number(row.final_distance || 0),
          difficulty: (row.difficulty as Difficulty) || 'easy',
          map_id: row.map_id || 'classic',
          event_id: row.event_id || '',
          completed_at: row.completed_at || new Date().toISOString(),
        }));
      }
    } catch {
      // Offline fallback to local entries
    }
  }

  const seen = new Set(remoteEntries.map((r) => r.id));
  return [...remoteEntries, ...localEntries.filter((l) => !seen.has(l.id))].sort((a, b) => {
    if (b.final_score !== a.final_score) return b.final_score - a.final_score;
    if (b.final_distance !== a.final_distance) return b.final_distance - a.final_distance;
    return b.correct_answers - a.correct_answers;
  });
}

export async function saveAndSyncMatchResult(
  payload: MatchSubmissionPayload
): Promise<MatchSaveResult> {
  const normalized = normalizeMatchPayload(payload);

  // Queue & persist locally BEFORE attempting network sync so nothing is ever lost
  await offlineDb.queuePendingMatch({
    ...normalized,
    synced: false,
    syncStatus: 'pending',
    lastSyncError: null,
  });
  await offlineDb.saveLocalMatch({
    ...normalized,
    synced: false,
    syncStatus: 'pending',
    lastSyncError: null,
  });

  if (!navigator.onLine) {
    const pending = await offlineDb.getPendingMatches();
    return {
      status: 'pending',
      synced: false,
      pendingCount: pending.length,
      errorMessage: 'Device is offline. Saved locally and queued for sync.',
    };
  }

  try {
    await apiClient.submitMatch(buildApiPayload(normalized));

    // Remove from pending queue ONLY after confirmed D1 database persistence
    await offlineDb.removePendingMatch(normalized.id);
    await offlineDb.saveLocalMatch({
      ...normalized,
      synced: true,
      syncStatus: 'synced',
      lastSyncError: null,
    });
    const pending = await offlineDb.getPendingMatches();
    return {
      status: 'synced',
      synced: true,
      pendingCount: pending.length,
      errorMessage: null,
    };
  } catch (err) {
    const errMsg = formatApiError(err);
    const nextStatus: MatchSyncStatus = navigator.onLine ? 'failed' : 'pending';
    await offlineDb.saveLocalMatch({
      ...normalized,
      synced: false,
      syncStatus: nextStatus,
      lastSyncError: errMsg,
    });
    const pending = await offlineDb.getPendingMatches();
    return {
      status: nextStatus,
      synced: false,
      pendingCount: pending.length,
      errorMessage: errMsg,
    };
  }
}

export async function flushPendingMatchQueue(): Promise<FlushSyncResult> {
  if (activeFlushPromise) {
    return activeFlushPromise;
  }

  activeFlushPromise = (async (): Promise<FlushSyncResult> => {
    const pending = await offlineDb.getPendingMatches();
    if (pending.length === 0) {
      return {
        syncedCount: 0,
        failedCount: 0,
        remainingCount: 0,
        syncedMatchIds: [],
        errors: [],
      };
    }

    if (!navigator.onLine) {
      return {
        syncedCount: 0,
        failedCount: 0,
        remainingCount: pending.length,
        syncedMatchIds: [],
        errors: [],
      };
    }

    let syncedCount = 0;
    let failedCount = 0;
    const syncedMatchIds: string[] = [];
    const errors: string[] = [];

    for (const match of pending) {
      const normalized = normalizeMatchPayload(match);
      try {
        await apiClient.submitMatch(buildApiPayload(normalized));

        // Confirm removal ONLY on D1 database success
        await offlineDb.removePendingMatch(normalized.id);
        await offlineDb.saveLocalMatch({
          ...normalized,
          synced: true,
          syncStatus: 'synced',
          lastSyncError: null,
        });
        syncedCount++;
        syncedMatchIds.push(normalized.id);
      } catch (err) {
        const errMsg = formatApiError(err);
        failedCount++;
        errors.push(`Match ${normalized.id.slice(0, 8)}: ${errMsg}`);
        await offlineDb.saveLocalMatch({
          ...normalized,
          synced: false,
          syncStatus: navigator.onLine ? 'failed' : 'pending',
          lastSyncError: errMsg,
        });
        if (!navigator.onLine) {
          break;
        }
      }
    }

    const remaining = await offlineDb.getPendingMatches();
    return {
      syncedCount,
      failedCount,
      remainingCount: remaining.length,
      syncedMatchIds,
      errors,
    };
  })();

  try {
    return await activeFlushPromise;
  } finally {
    activeFlushPromise = null;
  }
}

export async function reconcileConfirmedRemoteMatches(
  remoteMatches: MatchSubmissionPayload[]
): Promise<void> {
  if (remoteMatches.length === 0) return;
  const pending = await offlineDb.getPendingMatches();
  const pendingIds = new Set(pending.map((p) => p.id));

  for (const rm of remoteMatches) {
    if (pendingIds.has(rm.id)) {
      await offlineDb.removePendingMatch(rm.id);
    }
    await offlineDb.saveLocalMatch({
      ...rm,
      synced: true,
      syncStatus: 'synced',
      lastSyncError: null,
    });
  }
}

export function getBundledDefaultQuestions(): QuestionRecord[] {
  return BUNDLED_QUESTIONS;
}
