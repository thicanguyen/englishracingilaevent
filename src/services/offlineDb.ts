import { EventRecord, MatchSubmissionPayload, QuestionRecord, RacingMap } from '../types/game';

const DB_NAME = 'english_buzzer_racing_db';
const DB_VERSION = 1;

const STORES = {
  PENDING_MATCHES: 'pending_matches',
  COMPLETED_MATCHES: 'completed_matches',
  QUESTIONS: 'questions',
  MAPS: 'maps',
  EVENTS: 'events',
  META: 'meta',
} as const;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.PENDING_MATCHES)) {
        db.createObjectStore(STORES.PENDING_MATCHES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.COMPLETED_MATCHES)) {
        db.createObjectStore(STORES.COMPLETED_MATCHES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.QUESTIONS)) {
        db.createObjectStore(STORES.QUESTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.MAPS)) {
        db.createObjectStore(STORES.MAPS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.EVENTS)) {
        db.createObjectStore(STORES.EVENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putManyToStore<T>(storeName: string, items: T[], clearFirst = false): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    if (clearFirst) {
      store.clear();
    }
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function putOneToStore<T>(storeName: string, item: T): Promise<void> {
  return putManyToStore(storeName, [item], false);
}

async function deleteFromStore(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getMeta<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.META, 'readonly');
      const req = tx.objectStore(STORES.META).get(key);
      req.onsuccess = () => resolve(req.result ? (req.result.value as T) : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function setMeta<T>(key: string, value: T): Promise<void> {
  await putOneToStore(STORES.META, { key, value });
}

export const offlineDb = {
  // Pending Match Sync Queue
  getPendingMatches: () => getAllFromStore<MatchSubmissionPayload>(STORES.PENDING_MATCHES),
  queuePendingMatch: (match: MatchSubmissionPayload) =>
    putOneToStore(STORES.PENDING_MATCHES, match),
  removePendingMatch: (matchId: string) => deleteFromStore(STORES.PENDING_MATCHES, matchId),

  // Local Completed Match History
  getLocalMatches: () => getAllFromStore<MatchSubmissionPayload>(STORES.COMPLETED_MATCHES),
  saveLocalMatch: (match: MatchSubmissionPayload) =>
    putOneToStore(STORES.COMPLETED_MATCHES, match),

  // Cached Questions
  getCachedQuestions: () => getAllFromStore<QuestionRecord>(STORES.QUESTIONS),
  saveCachedQuestions: (questions: QuestionRecord[], clearFirst = true) =>
    putManyToStore(STORES.QUESTIONS, questions, clearFirst),
  upsertCachedQuestion: (question: QuestionRecord) => putOneToStore(STORES.QUESTIONS, question),

  // Cached Maps
  getCachedMaps: () => getAllFromStore<RacingMap>(STORES.MAPS),
  saveCachedMaps: (maps: RacingMap[], clearFirst = true) =>
    putManyToStore(STORES.MAPS, maps, clearFirst),
  upsertCachedMap: (map: RacingMap) => putOneToStore(STORES.MAPS, map),

  // Cached Events
  getCachedEvents: () => getAllFromStore<EventRecord>(STORES.EVENTS),
  saveCachedEvents: (events: EventRecord[], clearFirst = true) =>
    putManyToStore(STORES.EVENTS, events, clearFirst),
  upsertCachedEvent: (ev: EventRecord) => putOneToStore(STORES.EVENTS, ev),

  // Meta (e.g. local preview admin passcode hash)
  getMeta,
  setMeta,
};
