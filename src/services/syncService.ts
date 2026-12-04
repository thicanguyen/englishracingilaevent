import { DEFAULT_EVENTS, DEFAULT_MAPS } from '../constants/gameConfig';
import bundledQuestions from '../data/questions.json';
import { isSupabaseConfigured, supabase, supabaseConfigReason } from '../lib/supabase';
import {
  EventRecord,
  MatchSubmissionPayload,
  MatchSyncStatus,
  QuestionRecord,
  RacingMap,
} from '../types/game';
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

function buildRpcPayload(payload: MatchSubmissionPayload): Record<string, unknown> {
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

function formatSupabaseError(err: unknown): string {
  if (!err) return 'Unknown database error';
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: unknown }).message || 'Database error');
    const details =
      'details' in err && (err as { details?: unknown }).details
        ? ` (${String((err as { details: unknown }).details)})`
        : '';
    return `${msg}${details}`;
  }
  return 'Failed to reach database';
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
  if (isSupabaseConfigured && supabase && navigator.onLine) {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('is_active', true);
      if (!error && data && data.length > 0) {
        const mapped = data as QuestionRecord[];
        await offlineDb.saveCachedQuestions(mapped, true);
        return mapped;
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
  if (isSupabaseConfigured && supabase && navigator.onLine) {
    try {
      const query = supabase.from('maps').select('*');
      const { data, error } = includeInactive ? await query : await query.eq('is_active', true);
      if (!error && data && data.length > 0) {
        const merged = (data as RacingMap[]).map(mergeMapWithDefault);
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
  if (isSupabaseConfigured && supabase && navigator.onLine) {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        await offlineDb.saveCachedEvents(data as EventRecord[], true);
        return data as EventRecord[];
      }
    } catch {
      // Fallback
    }
  }
  const cached = await offlineDb.getCachedEvents();
  return cached.length > 0 ? cached : DEFAULT_EVENTS;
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

  if (!isSupabaseConfigured || !supabase) {
    const errMsg = supabaseConfigReason || 'Supabase connection is not configured.';
    await offlineDb.saveLocalMatch({
      ...normalized,
      synced: false,
      syncStatus: 'failed',
      lastSyncError: errMsg,
    });
    const pending = await offlineDb.getPendingMatches();
    return {
      status: 'failed',
      synced: false,
      pendingCount: pending.length,
      errorMessage: errMsg,
    };
  }

  try {
    const { error } = await supabase.rpc('submit_match_result', {
      payload: buildRpcPayload(normalized),
    });

    if (!error) {
      // Remove from pending queue ONLY after confirmed database persistence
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
    }

    const errMsg = formatSupabaseError(error);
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
  } catch (err) {
    const errMsg = formatSupabaseError(err);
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

    if (!isSupabaseConfigured || !supabase) {
      return {
        syncedCount: 0,
        failedCount: pending.length,
        remainingCount: pending.length,
        syncedMatchIds: [],
        errors: [supabaseConfigReason || 'Supabase is not configured.'],
      };
    }

    let syncedCount = 0;
    let failedCount = 0;
    const syncedMatchIds: string[] = [];
    const errors: string[] = [];

    for (const match of pending) {
      const normalized = normalizeMatchPayload(match);
      try {
        const { error } = await supabase.rpc('submit_match_result', {
          payload: buildRpcPayload(normalized),
        });

        if (!error) {
          // Confirm removal ONLY on database success
          await offlineDb.removePendingMatch(normalized.id);
          await offlineDb.saveLocalMatch({
            ...normalized,
            synced: true,
            syncStatus: 'synced',
            lastSyncError: null,
          });
          syncedCount++;
          syncedMatchIds.push(normalized.id);
        } else {
          const errMsg = formatSupabaseError(error);
          failedCount++;
          errors.push(`Match ${normalized.id.slice(0, 8)}: ${errMsg}`);
          await offlineDb.saveLocalMatch({
            ...normalized,
            synced: false,
            syncStatus: 'failed',
            lastSyncError: errMsg,
          });
        }
      } catch (err) {
        const errMsg = formatSupabaseError(err);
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
