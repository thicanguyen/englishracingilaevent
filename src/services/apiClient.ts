import {
  EventRecord,
  MatchSubmissionPayload,
  QuestionRecord,
  RacingMap,
} from '../types/game';

export interface ApiError extends Error {
  status: number;
}

function makeApiError(message: string, status: number): ApiError {
  const err = new Error(message) as ApiError;
  err.status = status;
  return err;
}

async function requestJson<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    token?: string | null;
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeoutMs ?? 12_000);

  try {
    const headers: Record<string, string> = {};
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (options.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }

    const res = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? ((await res.json()) as Record<string, unknown>) : null;

    if (!res.ok) {
      const msg =
        (data && typeof data.error === 'string' && data.error) ||
        `Server returned HTTP ${res.status}`;
      throw makeApiError(msg, res.status);
    }

    return (data ?? {}) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw makeApiError('Database request timed out.', 408);
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export interface LeaderboardApiEntry {
  id: string;
  match_id: string;
  nickname: string;
  player_color: string;
  car_type: string;
  final_score: number;
  correct_answers: number;
  incorrect_answers: number;
  final_distance: number;
  ranking: number;
  is_winner: boolean;
  difficulty: string;
  map_id: string;
  event_id: string;
  event_name: string;
  completed_at: string;
}

export const apiClient = {
  getHealth: () =>
    requestJson<{ ok: boolean; database: string; questions: number; matches: number }>(
      '/api/health'
    ),

  getQuestions: () => requestJson<{ questions: QuestionRecord[] }>('/api/questions'),

  getMaps: (includeInactive = false) =>
    requestJson<{ maps: RacingMap[] }>(
      `/api/maps${includeInactive ? '?include_inactive=1' : ''}`
    ),

  getEvents: () => requestJson<{ events: EventRecord[] }>('/api/events'),

  getLeaderboard: () => requestJson<{ entries: LeaderboardApiEntry[] }>('/api/leaderboard'),

  submitMatch: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; id: string; deduplicated: boolean }>('/api/matches', {
      method: 'POST',
      body: payload,
      timeoutMs: 15_000,
    }),

  getAdminStatus: () =>
    requestJson<{ configured: boolean; managedByEnv: boolean }>('/api/admin/status'),

  claimAdminPassword: (password: string) =>
    requestJson<{ ok: boolean; token: string; expiresAt: number }>('/api/admin/claim', {
      method: 'POST',
      body: { password },
    }),

  loginAdmin: (password: string) =>
    requestJson<{ ok: boolean; token: string; expiresAt: number; managedByEnv?: boolean }>(
      '/api/admin/login',
      {
        method: 'POST',
        body: { password },
      }
    ),

  changeAdminPassword: (token: string, currentPassword: string, newPassword: string) =>
    requestJson<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      token,
      body: { currentPassword, newPassword },
    }),

  listAdminMatches: (token: string) =>
    requestJson<{ matches: MatchSubmissionPayload[] }>('/api/admin/matches', {
      token,
      timeoutMs: 15_000,
    }),

  upsertAdminQuestions: (token: string, questions: QuestionRecord[]) =>
    requestJson<{ ok: boolean; count: number }>('/api/admin/questions', {
      method: 'POST',
      token,
      body: { questions },
      timeoutMs: 20_000,
    }),

  toggleAdminQuestion: (token: string, id: string, is_active: boolean) =>
    requestJson<{ ok: boolean }>(`/api/admin/questions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: { is_active },
    }),

  createAdminEvent: (token: string, ev: EventRecord) =>
    requestJson<{ ok: boolean; event: EventRecord }>('/api/admin/events', {
      method: 'POST',
      token,
      body: ev,
    }),

  updateAdminMap: (token: string, mapItem: RacingMap) =>
    requestJson<{ ok: boolean }>(`/api/admin/maps/${encodeURIComponent(mapItem.id)}`, {
      method: 'PATCH',
      token,
      body: {
        name: mapItem.name,
        description: mapItem.description,
        preview_image: mapItem.preview_image,
        is_active: mapItem.is_active,
      },
    }),
};
