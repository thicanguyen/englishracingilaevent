import { DEFAULT_EVENTS, DEFAULT_MAPS } from '../constants/gameConfig';
import bundledQuestions from '../data/questions.json';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  EventRecord,
  MatchSubmissionPayload,
  QuestionRecord,
  RacingMap,
} from '../types/game';
import { offlineDb } from './offlineDb';

const BUNDLED_QUESTIONS: QuestionRecord[] = bundledQuestions as QuestionRecord[];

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
): Promise<{ synced: boolean; pendingCount: number }> {
  // Always save to local match history immediately
  await offlineDb.saveLocalMatch({ ...payload, synced: false });

  if (isSupabaseConfigured && supabase && navigator.onLine) {
    try {
      const { error } = await supabase.rpc('submit_match_result', { payload });
      if (!error) {
        await offlineDb.saveLocalMatch({ ...payload, synced: true });
        const pending = await offlineDb.getPendingMatches();
        return { synced: true, pendingCount: pending.length };
      }
    } catch {
      // Fall through to offline queue
    }
  }

  // Queue in IndexedDB for automatic retry when online
  await offlineDb.queuePendingMatch(payload);
  const pending = await offlineDb.getPendingMatches();
  return { synced: false, pendingCount: pending.length };
}

export async function flushPendingMatchQueue(): Promise<{
  syncedCount: number;
  remainingCount: number;
}> {
  if (!isSupabaseConfigured || !supabase || !navigator.onLine) {
    const pending = await offlineDb.getPendingMatches();
    return { syncedCount: 0, remainingCount: pending.length };
  }

  const pending = await offlineDb.getPendingMatches();
  let syncedCount = 0;

  for (const match of pending) {
    try {
      const { error } = await supabase.rpc('submit_match_result', { payload: match });
      if (!error) {
        await offlineDb.removePendingMatch(match.id);
        await offlineDb.saveLocalMatch({ ...match, synced: true });
        syncedCount++;
      }
    } catch {
      // Stop on network drop and retry next online event
      break;
    }
  }

  const remaining = await offlineDb.getPendingMatches();
  return { syncedCount, remainingCount: remaining.length };
}

export function getBundledDefaultQuestions(): QuestionRecord[] {
  return BUNDLED_QUESTIONS;
}
