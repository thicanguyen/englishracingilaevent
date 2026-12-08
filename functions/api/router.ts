// Web-Standard Cloudflare D1 + Pages Functions / Workers API Router
// Zero Node-only dependencies so it runs natively on Cloudflare Workers/Pages and Node 22+.

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    changes?: number;
    duration?: number;
    last_row_id?: number;
  };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

export interface StaticAssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  DB: D1Database;
  ASSETS?: StaticAssetsBinding;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
}

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_OPTIONS = new Set(['A', 'B', 'C', 'D']);
const PBKDF2_ITERATIONS = 100_000;
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hashPasswordPbkdf2(password: string, existingSaltHex?: string): Promise<string> {
  const saltBytes = existingSaltHex
    ? fromHex(existingSaltHex) || crypto.getRandomValues(new Uint8Array(16))
    : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(saltBytes)}$${toHex(new Uint8Array(derivedBits))}`;
}

async function verifyPasswordPbkdf2(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  const saltBytes = fromHex(saltHex);
  const expectedBytes = fromHex(expectedHex);
  if (!saltBytes || !expectedBytes || !Number.isInteger(iterations) || iterations < 10_000) {
    return false;
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return constantTimeEqual(new Uint8Array(derivedBits), expectedBytes);
}

async function constantTimeCompareString(a: string, b: string): Promise<boolean> {
  const aHash = new Uint8Array(await crypto.subtle.digest('SHA-256', textEncoder.encode(a)));
  const bHash = new Uint8Array(await crypto.subtle.digest('SHA-256', textEncoder.encode(b)));
  return constantTimeEqual(aHash, bHash);
}

async function getSigningSecret(env: Env): Promise<string> {
  if (env.ADMIN_SESSION_SECRET && env.ADMIN_SESSION_SECRET.trim().length >= 16) {
    return env.ADMIN_SESSION_SECRET.trim();
  }
  const existing = await env.DB.prepare('SELECT value FROM admin_config WHERE id = 2').first<{
    value: string;
  }>();
  if (existing?.value) {
    return existing.value;
  }
  const generated = toHex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT OR IGNORE INTO admin_config (id, value) VALUES (2, ?)')
    .bind(generated)
    .run();
  const row = await env.DB.prepare('SELECT value FROM admin_config WHERE id = 2').first<{
    value: string;
  }>();
  return row?.value || generated;
}

async function signAdminToken(env: Env): Promise<{ token: string; expiresAt: number }> {
  const secret = await getSigningSecret(env);
  const now = Math.floor(Date.now() / 1000);
  const exp = now + SESSION_TTL_SECONDS;
  const payloadB64 = toBase64Url(textEncoder.encode(JSON.stringify({ sub: 'admin', iat: now, exp })));
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64)));
  return {
    token: `${payloadB64}.${toBase64Url(sig)}`,
    expiresAt: exp * 1000,
  };
}

async function verifyAdminBearerToken(request: Request, env: Env): Promise<boolean> {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  let providedSig: Uint8Array;
  try {
    providedSig = fromBase64Url(sigB64);
  } catch {
    return false;
  }

  const secret = await getSigningSecret(env);
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64))
  );
  if (!constantTimeEqual(providedSig, expectedSig)) return false;

  try {
    const payload = JSON.parse(textDecoder.decode(fromBase64Url(payloadB64))) as {
      sub?: string;
      exp?: number;
    };
    const now = Math.floor(Date.now() / 1000);
    return payload.sub === 'admin' && typeof payload.exp === 'number' && payload.exp > now;
  } catch {
    return false;
  }
}

function isSameOriginAllowed(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const reqUrl = new URL(request.url);
    if (originUrl.origin === reqUrl.origin) return true;
    const fwdHost = request.headers.get('X-Forwarded-Host');
    if (fwdHost && originUrl.host === fwdHost) return true;
    return false;
  } catch {
    return false;
  }
}

async function readJsonBody<T>(request: Request, maxBytes = 512_000): Promise<T | null> {
  const text = await request.text();
  if (!text || text.length > maxBytes) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function sanitizeId(raw: unknown, maxLen = 80): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  return raw.trim().slice(0, maxLen);
}

function sanitizeSafeUrl(raw: unknown): string | null {
  if (raw == null || raw === '') return null;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^[a-zA-Z0-9_-]{1,40}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
    return null;
  } catch {
    return null;
  }
}

function toNonNegInt(raw: unknown, fallback = 0, max = 10_000_000): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(max, Math.round(num));
}

function parseJsonObjectSafe(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function getAdminAuthMeta(env: Env): Promise<{
  configured: boolean;
  managedByEnv: boolean;
  storedHash: string | null;
}> {
  const envPw = env.ADMIN_PASSWORD?.trim();
  if (envPw && envPw.length >= 4) {
    return { configured: true, managedByEnv: true, storedHash: null };
  }
  const row = await env.DB.prepare('SELECT value FROM admin_config WHERE id = 1').first<{
    value: string;
  }>();
  return {
    configured: Boolean(row?.value),
    managedByEnv: false,
    storedHash: row?.value || null,
  };
}

async function verifyAdminCredentials(env: Env, password: string): Promise<boolean> {
  const meta = await getAdminAuthMeta(env);
  if (!meta.configured) return false;
  if (meta.managedByEnv && env.ADMIN_PASSWORD) {
    return constantTimeCompareString(password, env.ADMIN_PASSWORD.trim());
  }
  if (meta.storedHash) {
    return verifyPasswordPbkdf2(password, meta.storedHash);
  }
  return false;
}

export async function handleApiRequest(request: Request, env: Env): Promise<Response> {
  if (!env?.DB) {
    return errorResponse('Cloudflare D1 database binding (DB) is not configured.', 500);
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (method !== 'GET' && !isSameOriginAllowed(request)) {
    return errorResponse('Cross-origin request rejected.', 403);
  }

  try {
    // 1. Health Check
    if (path === '/api/health' && method === 'GET') {
      const qCount = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM questions').first<{
        cnt: number;
      }>();
      const mCount = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM matches').first<{
        cnt: number;
      }>();
      return jsonResponse({
        ok: true,
        database: 'cloudflare-d1',
        questions: Number(qCount?.cnt || 0),
        matches: Number(mCount?.cnt || 0),
      });
    }

    // 2. Public Questions
    if (path === '/api/questions' && method === 'GET') {
      const includeInactive = url.searchParams.get('include_inactive') === '1';
      if (includeInactive && !(await verifyAdminBearerToken(request, env))) {
        return errorResponse('Admin authorization required.', 401);
      }

      const stmt = includeInactive
        ? env.DB.prepare(
            'SELECT id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty, category, image_url, is_active, created_at FROM questions ORDER BY created_at ASC'
          )
        : env.DB.prepare(
            'SELECT id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty, category, image_url, is_active, created_at FROM questions WHERE is_active = 1 ORDER BY created_at ASC'
          );

      const { results } = await stmt.all<Record<string, unknown>>();
      const mapped = results.map((r) => ({
        id: String(r.id),
        question_text: String(r.question_text),
        option_a: String(r.option_a),
        option_b: String(r.option_b),
        option_c: String(r.option_c),
        option_d: String(r.option_d),
        correct_option: String(r.correct_option),
        explanation: String(r.explanation || ''),
        difficulty: String(r.difficulty),
        category: String(r.category || 'Vocabulary'),
        image_url: r.image_url ? String(r.image_url) : null,
        is_active: Number(r.is_active) === 1,
        created_at: r.created_at ? String(r.created_at) : undefined,
      }));
      return jsonResponse({ questions: mapped });
    }

    // 3. Public Maps
    if (path === '/api/maps' && method === 'GET') {
      const includeInactive = url.searchParams.get('include_inactive') === '1';
      const stmt = includeInactive
        ? env.DB.prepare(
            'SELECT id, name, description, preview_image, theme_config, is_active FROM maps'
          )
        : env.DB.prepare(
            'SELECT id, name, description, preview_image, theme_config, is_active FROM maps WHERE is_active = 1'
          );

      const { results } = await stmt.all<Record<string, unknown>>();
      const mapped = results.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        description: String(r.description || ''),
        preview_image: String(r.preview_image || ''),
        theme_config: parseJsonObjectSafe(String(r.theme_config || '{}')),
        is_active: Number(r.is_active) === 1,
      }));
      return jsonResponse({ maps: mapped });
    }

    // 4. Public Events
    if (path === '/api/events' && method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT id, name, center_name, created_at FROM events ORDER BY created_at DESC'
      ).all<Record<string, unknown>>();
      return jsonResponse({ events: results });
    }

    // 5. Public Leaderboard
    if (path === '/api/leaderboard' && method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT
          mp.id,
          mp.match_id,
          mp.nickname,
          mp.player_color,
          mp.car_type,
          mp.final_score,
          mp.correct_answers,
          mp.incorrect_answers,
          mp.final_distance,
          mp.ranking,
          mp.is_winner,
          m.difficulty,
          m.map_id,
          m.event_id,
          m.event_name,
          m.completed_at
        FROM match_players mp
        INNER JOIN matches m ON m.id = mp.match_id
        ORDER BY mp.final_score DESC, mp.final_distance DESC, mp.correct_answers DESC
        LIMIT 250`
      ).all<Record<string, unknown>>();

      const entries = results.map((r) => ({
        id: String(r.id),
        match_id: String(r.match_id),
        nickname: String(r.nickname),
        player_color: String(r.player_color),
        car_type: String(r.car_type),
        final_score: Number(r.final_score || 0),
        correct_answers: Number(r.correct_answers || 0),
        incorrect_answers: Number(r.incorrect_answers || 0),
        final_distance: Number(r.final_distance || 0),
        ranking: Number(r.ranking || 1),
        is_winner: Number(r.is_winner) === 1,
        difficulty: String(r.difficulty),
        map_id: String(r.map_id || 'classic'),
        event_id: String(r.event_id || ''),
        event_name: String(r.event_name || ''),
        completed_at: String(r.completed_at),
      }));

      return jsonResponse({ entries });
    }

    // 6. Submit Completed Match Result (Atomic D1 Batch + UUID Deduplication)
    if (path === '/api/matches' && method === 'POST') {
      const body = await readJsonBody<{
        id?: unknown;
        event_id?: unknown;
        event_name?: unknown;
        map_id?: unknown;
        difficulty?: unknown;
        player_count?: unknown;
        question_count?: unknown;
        status?: unknown;
        started_at?: unknown;
        completed_at?: unknown;
        duration_seconds?: unknown;
        winner_player_id?: unknown;
        players?: unknown;
        answer_logs?: unknown;
      }>(request, 1_000_000);

      if (!body) return errorResponse('Invalid JSON payload.', 400);

      const matchId = sanitizeId(body.id);
      if (!matchId) return errorResponse('Valid match ID is required.', 400);

      const difficulty = typeof body.difficulty === 'string' ? body.difficulty : '';
      if (!VALID_DIFFICULTIES.has(difficulty)) {
        return errorResponse('Invalid difficulty.', 400);
      }

      if (!Array.isArray(body.players) || body.players.length < 2 || body.players.length > 4) {
        return errorResponse('Match must include between 2 and 4 players.', 400);
      }

      const playerCount = Number(body.player_count);
      if (!Number.isInteger(playerCount) || playerCount !== body.players.length) {
        return errorResponse('player_count must match players length.', 400);
      }

      const questionCount = Number(body.question_count);
      if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 100) {
        return errorResponse('Invalid question_count.', 400);
      }

      const startedAt = sanitizeText(body.started_at, 64) || new Date().toISOString();
      const completedAt = sanitizeText(body.completed_at, 64) || new Date().toISOString();
      if (Number.isNaN(Date.parse(startedAt)) || Number.isNaN(Date.parse(completedAt))) {
        return errorResponse('Invalid match timestamps.', 400);
      }

      const startMs = Date.parse(startedAt);
      const endMs = Date.parse(completedAt);
      const computedDuration = Math.max(0, Math.round((endMs - startMs) / 1000));
      const durationSeconds =
        typeof body.duration_seconds === 'number' && Number.isFinite(body.duration_seconds)
          ? toNonNegInt(body.duration_seconds, computedDuration, 86_400)
          : computedDuration;

      // Deduplicate by match UUID without touching existing records
      const existingMatch = await env.DB.prepare('SELECT id FROM matches WHERE id = ?')
        .bind(matchId)
        .first<{ id: string }>();
      if (existingMatch) {
        const existingPlayers = await env.DB.prepare(
          'SELECT COUNT(*) AS cnt FROM match_players WHERE match_id = ?'
        )
          .bind(matchId)
          .first<{ cnt: number }>();
        if (Number(existingPlayers?.cnt || 0) >= body.players.length) {
          return jsonResponse({ ok: true, id: matchId, deduplicated: true });
        }
      }

      // Validate players
      const cleanPlayers: Array<{
        id: string;
        nickname: string;
        player_color: string;
        car_type: string;
        final_score: number;
        correct_answers: number;
        incorrect_answers: number;
        final_distance: number;
        ranking: number;
        is_winner: number;
      }> = [];

      const winnerIdRaw = sanitizeId(body.winner_player_id) || '';

      for (const rawPlayer of body.players as Array<Record<string, unknown>>) {
        const pId = sanitizeId(rawPlayer?.id);
        if (!pId) return errorResponse('Every player must have a valid id.', 400);
        const nickname = sanitizeText(rawPlayer?.nickname, 50) || 'Racer';
        const playerColor = sanitizeText(rawPlayer?.player_color, 30, 'red') || 'red';
        const carType = sanitizeText(rawPlayer?.car_type, 30, 'kart') || 'kart';
        const finalScore = toNonNegInt(rawPlayer?.final_score, 0, 1_000_000);
        const correctAnswers = toNonNegInt(rawPlayer?.correct_answers, 0, 500);
        const incorrectAnswers = toNonNegInt(rawPlayer?.incorrect_answers, 0, 500);
        const finalDistance = toNonNegInt(rawPlayer?.final_distance, 0, 10_000);
        const ranking = Math.max(1, Math.min(4, toNonNegInt(rawPlayer?.ranking, 1, 4)));
        const isWinner =
          typeof rawPlayer?.is_winner === 'boolean'
            ? rawPlayer.is_winner
              ? 1
              : 0
            : pId === winnerIdRaw || ranking === 1
            ? 1
            : 0;

        cleanPlayers.push({
          id: pId,
          nickname,
          player_color: playerColor,
          car_type: carType,
          final_score: finalScore,
          correct_answers: correctAnswers,
          incorrect_answers: incorrectAnswers,
          final_distance: finalDistance,
          ranking,
          is_winner: isWinner,
        });
      }

      const playerIdSet = new Set(cleanPlayers.map((p) => p.id));
      const resolvedWinnerId =
        (winnerIdRaw && playerIdSet.has(winnerIdRaw) ? winnerIdRaw : null) ||
        cleanPlayers.find((p) => p.is_winner === 1)?.id ||
        cleanPlayers[0].id;

      // Resolve event_id safely against foreign key
      const eventId = sanitizeId(body.event_id);
      const eventName = sanitizeText(body.event_name, 120) || 'ILA English Buzzer Racing';
      if (eventId) {
        await env.DB.prepare(
          'INSERT OR IGNORE INTO events (id, name, center_name, created_at) VALUES (?, ?, ?, ?)'
        )
          .bind(eventId, eventName, 'ILA English Buzzer Racing', completedAt)
          .run();
      }

      // Resolve map_id safely against foreign key
      const rawMapId = sanitizeId(body.map_id);
      let resolvedMapId: string | null = null;
      if (rawMapId) {
        const existingMap = await env.DB.prepare('SELECT id FROM maps WHERE id = ?')
          .bind(rawMapId)
          .first<{ id: string }>();
        if (existingMap) resolvedMapId = existingMap.id;
      }

      // Validate answer logs & resolve existing question IDs cleanly
      const rawLogs = Array.isArray(body.answer_logs) ? body.answer_logs.slice(0, 250) : [];
      const referencedQuestionIds = Array.from(
        new Set(
          rawLogs
            .map((l) => sanitizeId((l as Record<string, unknown>)?.question_id))
            .filter((x): x is string => Boolean(x))
        )
      );

      const knownQuestionIds = new Set<string>();
      for (let i = 0; i < referencedQuestionIds.length; i += 50) {
        const chunk = referencedQuestionIds.slice(i, i + 50);
        const placeholders = chunk.map(() => '?').join(',');
        const qRows = await env.DB.prepare(
          `SELECT id FROM questions WHERE id IN (${placeholders})`
        )
          .bind(...chunk)
          .all<{ id: string }>();
        for (const r of qRows.results) knownQuestionIds.add(String(r.id));
      }

      const statements: D1PreparedStatement[] = [];

      statements.push(
        env.DB.prepare(
          `INSERT INTO matches (
            id, event_id, event_name, map_id, difficulty, player_count,
            question_count, status, started_at, completed_at, duration_seconds, winner_player_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            event_id = excluded.event_id,
            event_name = excluded.event_name,
            map_id = excluded.map_id,
            difficulty = excluded.difficulty,
            player_count = excluded.player_count,
            question_count = excluded.question_count,
            started_at = excluded.started_at,
            completed_at = excluded.completed_at,
            duration_seconds = excluded.duration_seconds,
            winner_player_id = excluded.winner_player_id`
        ).bind(
          matchId,
          eventId,
          eventName,
          resolvedMapId,
          difficulty,
          playerCount,
          questionCount,
          startedAt,
          completedAt,
          durationSeconds,
          resolvedWinnerId
        )
      );

      for (const p of cleanPlayers) {
        statements.push(
          env.DB.prepare(
            `INSERT INTO match_players (
              id, match_id, nickname, player_color, car_type,
              final_score, correct_answers, incorrect_answers, final_distance, ranking, is_winner
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              nickname = excluded.nickname,
              player_color = excluded.player_color,
              car_type = excluded.car_type,
              final_score = excluded.final_score,
              correct_answers = excluded.correct_answers,
              incorrect_answers = excluded.incorrect_answers,
              final_distance = excluded.final_distance,
              ranking = excluded.ranking,
              is_winner = excluded.is_winner`
          ).bind(
            p.id,
            matchId,
            p.nickname,
            p.player_color,
            p.car_type,
            p.final_score,
            p.correct_answers,
            p.incorrect_answers,
            p.final_distance,
            p.ranking,
            p.is_winner
          )
        );
      }

      for (const rawLog of rawLogs as Array<Record<string, unknown>>) {
        const logId = sanitizeId(rawLog?.id);
        const pId = sanitizeId(rawLog?.player_id);
        if (!logId || !pId || !playerIdSet.has(pId)) continue;

        const qIdRaw = sanitizeId(rawLog?.question_id);
        const qId = qIdRaw && knownQuestionIds.has(qIdRaw) ? qIdRaw : null;
        const selectedAnswer = sanitizeText(rawLog?.selected_answer, 200, '');
        const isCorrect = rawLog?.is_correct ? 1 : 0;
        const buzzTime = toNonNegInt(rawLog?.buzzer_response_time, 0, 120_000);
        const answerTime = toNonNegInt(rawLog?.answer_response_time, 0, 120_000);
        const logCreatedAt = sanitizeText(rawLog?.created_at, 64) || completedAt;

        statements.push(
          env.DB.prepare(
            `INSERT INTO answer_logs (
              id, match_id, player_id, question_id, selected_answer,
              is_correct, buzzer_response_time, answer_response_time, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO NOTHING`
          ).bind(
            logId,
            matchId,
            pId,
            qId,
            selectedAnswer,
            isCorrect,
            buzzTime,
            answerTime,
            logCreatedAt
          )
        );
      }

      await env.DB.batch(statements);
      return jsonResponse({ ok: true, id: matchId, deduplicated: false }, 201);
    }

    // 7. Admin Auth Status
    if (path === '/api/admin/status' && method === 'GET') {
      const meta = await getAdminAuthMeta(env);
      return jsonResponse({
        configured: meta.configured,
        managedByEnv: meta.managedByEnv,
      });
    }

    // 8. Admin First-Time Password Claim (Atomic)
    if (path === '/api/admin/claim' && method === 'POST') {
      const body = await readJsonBody<{ password?: unknown }>(request, 4_096);
      const password = typeof body?.password === 'string' ? body.password : '';
      if (password.trim().length < 4 || password.length > 128) {
        return errorResponse('Password must be between 4 and 128 characters.', 400);
      }

      const meta = await getAdminAuthMeta(env);
      if (meta.configured) {
        return errorResponse('Admin password is already configured.', 409);
      }

      const hashed = await hashPasswordPbkdf2(password);
      const insertRes = await env.DB.prepare(
        'INSERT OR IGNORE INTO admin_config (id, value) VALUES (1, ?)'
      )
        .bind(hashed)
        .run();

      if ((insertRes.meta?.changes ?? 0) === 0) {
        return errorResponse('Admin password was already claimed.', 409);
      }

      const session = await signAdminToken(env);
      return jsonResponse({
        ok: true,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    }

    // 9. Admin Login
    if (path === '/api/admin/login' && method === 'POST') {
      const body = await readJsonBody<{ password?: unknown }>(request, 4_096);
      const password = typeof body?.password === 'string' ? body.password : '';
      if (!password) {
        return errorResponse('Password is required.', 400);
      }

      const meta = await getAdminAuthMeta(env);
      if (!meta.configured) {
        return errorResponse('Admin password has not been configured yet.', 409);
      }

      const ok = await verifyAdminCredentials(env, password);
      if (!ok) {
        return errorResponse('Incorrect admin password.', 401);
      }

      const session = await signAdminToken(env);
      return jsonResponse({
        ok: true,
        token: session.token,
        expiresAt: session.expiresAt,
        managedByEnv: meta.managedByEnv,
      });
    }

    // --- AUTHENTICATED ADMIN ENDPOINTS ---
    if (path.startsWith('/api/admin/')) {
      const authorized = await verifyAdminBearerToken(request, env);
      if (!authorized) {
        return errorResponse('Unauthorized admin session.', 401);
      }

      // 10. Change Admin Password
      if (path === '/api/admin/change-password' && method === 'POST') {
        const meta = await getAdminAuthMeta(env);
        if (meta.managedByEnv) {
          return errorResponse(
            'Admin password is controlled by the server ADMIN_PASSWORD environment secret.',
            400
          );
        }

        const body = await readJsonBody<{
          currentPassword?: unknown;
          newPassword?: unknown;
        }>(request, 4_096);
        const currentPw = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
        const newPw = typeof body?.newPassword === 'string' ? body.newPassword : '';
        if (!currentPw || newPw.trim().length < 4 || newPw.length > 128) {
          return errorResponse('New password must be between 4 and 128 characters.', 400);
        }

        const ok = await verifyAdminCredentials(env, currentPw);
        if (!ok) {
          return errorResponse('Incorrect current password.', 401);
        }

        const newHash = await hashPasswordPbkdf2(newPw);
        await env.DB.prepare(
          `INSERT INTO admin_config (id, value, updated_at)
           VALUES (1, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
           ON CONFLICT(id) DO UPDATE SET
             value = excluded.value,
             updated_at = excluded.updated_at`
        )
          .bind(newHash)
          .run();

        return jsonResponse({ ok: true });
      }

      // 11. List Matches + Players + Answer Logs
      if (path === '/api/admin/matches' && method === 'GET') {
        const limitParam = Number(url.searchParams.get('limit') || 200);
        const limit = Number.isInteger(limitParam) ? Math.min(500, Math.max(1, limitParam)) : 200;

        const { results: matchRows } = await env.DB.prepare(
          `SELECT
            m.id,
            m.event_id,
            COALESCE(NULLIF(m.event_name, ''), e.name, 'ILA English Festival') AS event_name,
            m.map_id,
            COALESCE(mp_map.name, m.map_id, 'Classic Racing') AS map_name,
            m.difficulty,
            m.player_count,
            m.question_count,
            m.status,
            m.started_at,
            m.completed_at,
            m.duration_seconds,
            m.winner_player_id
          FROM matches m
          LEFT JOIN events e ON e.id = m.event_id
          LEFT JOIN maps mp_map ON mp_map.id = m.map_id
          ORDER BY m.completed_at DESC
          LIMIT ?`
        )
          .bind(limit)
          .all<Record<string, unknown>>();

        if (matchRows.length === 0) {
          return jsonResponse({ matches: [] });
        }

        const matchIds = matchRows.map((m) => String(m.id));
        const playersByMatch = new Map<string, Array<Record<string, unknown>>>();
        const logsByMatch = new Map<string, Array<Record<string, unknown>>>();

        for (let i = 0; i < matchIds.length; i += 50) {
          const chunk = matchIds.slice(i, i + 50);
          const placeholders = chunk.map(() => '?').join(',');

          const pRes = await env.DB.prepare(
            `SELECT id, match_id, nickname, player_color, car_type, final_score,
                    correct_answers, incorrect_answers, final_distance, ranking, is_winner
             FROM match_players
             WHERE match_id IN (${placeholders})
             ORDER BY ranking ASC`
          )
            .bind(...chunk)
            .all<Record<string, unknown>>();

          for (const row of pRes.results) {
            const mId = String(row.match_id);
            const list = playersByMatch.get(mId) || [];
            list.push({
              id: String(row.id),
              match_id: mId,
              nickname: String(row.nickname),
              player_color: String(row.player_color),
              car_type: String(row.car_type),
              final_score: Number(row.final_score || 0),
              correct_answers: Number(row.correct_answers || 0),
              incorrect_answers: Number(row.incorrect_answers || 0),
              final_distance: Number(row.final_distance || 0),
              ranking: Number(row.ranking || 1),
              is_winner: Number(row.is_winner) === 1,
            });
            playersByMatch.set(mId, list);
          }

          const lRes = await env.DB.prepare(
            `SELECT l.id, l.match_id, l.player_id, l.question_id,
                    p.nickname AS player_nickname,
                    q.question_text AS question_text,
                    l.selected_answer, l.is_correct,
                    l.buzzer_response_time, l.answer_response_time, l.created_at
             FROM answer_logs l
             LEFT JOIN match_players p ON p.id = l.player_id
             LEFT JOIN questions q ON q.id = l.question_id
             WHERE l.match_id IN (${placeholders})
             ORDER BY l.created_at ASC`
          )
            .bind(...chunk)
            .all<Record<string, unknown>>();

          for (const row of lRes.results) {
            const mId = String(row.match_id);
            const list = logsByMatch.get(mId) || [];
            list.push({
              id: String(row.id),
              match_id: mId,
              player_id: String(row.player_id),
              question_id: row.question_id ? String(row.question_id) : '',
              player_nickname: row.player_nickname ? String(row.player_nickname) : undefined,
              question_text: row.question_text ? String(row.question_text) : undefined,
              selected_answer: String(row.selected_answer || ''),
              is_correct: Number(row.is_correct) === 1,
              buzzer_response_time: Number(row.buzzer_response_time || 0),
              answer_response_time: Number(row.answer_response_time || 0),
              created_at: String(row.created_at),
            });
            logsByMatch.set(mId, list);
          }
        }

        const matches = matchRows.map((m) => {
          const mId = String(m.id);
          return {
            id: mId,
            event_id: String(m.event_id || ''),
            event_name: String(m.event_name || ''),
            map_id: String(m.map_id || 'classic'),
            map_name: String(m.map_name || 'Classic Racing'),
            difficulty: String(m.difficulty),
            player_count: Number(m.player_count || 2),
            question_count: Number(m.question_count || 10),
            status: 'completed',
            started_at: String(m.started_at),
            completed_at: String(m.completed_at),
            duration_seconds: Number(m.duration_seconds || 0),
            winner_player_id: String(m.winner_player_id || ''),
            players: playersByMatch.get(mId) || [],
            answer_logs: logsByMatch.get(mId) || [],
          };
        });

        return jsonResponse({ matches });
      }

      // 12. Upsert Questions (Batch)
      if (path === '/api/admin/questions' && method === 'POST') {
        const body = await readJsonBody<{ questions?: unknown }>(request, 1_500_000);
        if (!Array.isArray(body?.questions) || body.questions.length === 0) {
          return errorResponse('questions array is required.', 400);
        }
        if (body.questions.length > 200) {
          return errorResponse('Submit at most 200 questions per batch.', 400);
        }

        const stmts: D1PreparedStatement[] = [];
        for (const item of body.questions as Array<Record<string, unknown>>) {
          const qId = sanitizeId(item?.id) || crypto.randomUUID();
          const qText = sanitizeText(item?.question_text, 500);
          const optA = sanitizeText(item?.option_a, 200);
          const optB = sanitizeText(item?.option_b, 200);
          const optC = sanitizeText(item?.option_c, 200);
          const optD = sanitizeText(item?.option_d, 200);
          const correct = typeof item?.correct_option === 'string' ? item.correct_option.toUpperCase() : '';
          const diff = typeof item?.difficulty === 'string' ? item.difficulty.toLowerCase() : '';

          if (!qText || !optA || !optB || !optC || !optD) {
            return errorResponse('Question text and all 4 options are required.', 400);
          }
          if (!VALID_OPTIONS.has(correct) || !VALID_DIFFICULTIES.has(diff)) {
            return errorResponse('Invalid correct_option or difficulty.', 400);
          }

          const explanation = sanitizeText(item?.explanation, 500, '');
          const category = sanitizeText(item?.category, 80, 'Vocabulary') || 'Vocabulary';
          const imageUrl = sanitizeSafeUrl(item?.image_url);
          const isActive = item?.is_active === false ? 0 : 1;

          stmts.push(
            env.DB.prepare(
              `INSERT INTO questions (
                id, question_text, option_a, option_b, option_c, option_d,
                correct_option, explanation, difficulty, category, image_url, is_active
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                question_text = excluded.question_text,
                option_a = excluded.option_a,
                option_b = excluded.option_b,
                option_c = excluded.option_c,
                option_d = excluded.option_d,
                correct_option = excluded.correct_option,
                explanation = excluded.explanation,
                difficulty = excluded.difficulty,
                category = excluded.category,
                image_url = excluded.image_url,
                is_active = excluded.is_active`
            ).bind(
              qId,
              qText,
              optA,
              optB,
              optC,
              optD,
              correct,
              explanation,
              diff,
              category,
              imageUrl,
              isActive
            )
          );
        }

        await env.DB.batch(stmts);
        return jsonResponse({ ok: true, count: stmts.length });
      }

      // 13. Toggle Question Active
      if (path.startsWith('/api/admin/questions/') && method === 'PATCH') {
        const qId = sanitizeId(decodeURIComponent(path.slice('/api/admin/questions/'.length)));
        if (!qId) return errorResponse('Invalid question ID.', 400);
        const body = await readJsonBody<{ is_active?: unknown }>(request, 1_024);
        if (typeof body?.is_active !== 'boolean') {
          return errorResponse('is_active boolean is required.', 400);
        }
        await env.DB.prepare('UPDATE questions SET is_active = ? WHERE id = ?')
          .bind(body.is_active ? 1 : 0, qId)
          .run();
        return jsonResponse({ ok: true });
      }

      // 14. Create Event
      if (path === '/api/admin/events' && method === 'POST') {
        const body = await readJsonBody<{
          id?: unknown;
          name?: unknown;
          center_name?: unknown;
          created_at?: unknown;
        }>(request, 8_192);
        const name = sanitizeText(body?.name, 120);
        if (!name) return errorResponse('Event name is required.', 400);

        const evId = sanitizeId(body?.id) || crypto.randomUUID();
        const centerName = sanitizeText(body?.center_name, 120, 'ILA English Buzzer Racing');
        const createdAt = sanitizeText(body?.created_at, 64) || new Date().toISOString();

        await env.DB.prepare(
          `INSERT INTO events (id, name, center_name, created_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             name = excluded.name,
             center_name = excluded.center_name`
        )
          .bind(evId, name, centerName, createdAt)
          .run();

        return jsonResponse({
          ok: true,
          event: { id: evId, name, center_name: centerName, created_at: createdAt },
        });
      }

      // 15. Update Map
      if (path.startsWith('/api/admin/maps/') && method === 'PATCH') {
        const mapId = sanitizeId(decodeURIComponent(path.slice('/api/admin/maps/'.length)));
        if (!mapId) return errorResponse('Invalid map ID.', 400);

        const body = await readJsonBody<{
          name?: unknown;
          description?: unknown;
          preview_image?: unknown;
          is_active?: unknown;
        }>(request, 16_384);
        if (!body) return errorResponse('Invalid JSON payload.', 400);

        const existing = await env.DB.prepare(
          'SELECT id, name, description, preview_image, is_active FROM maps WHERE id = ?'
        )
          .bind(mapId)
          .first<{
            id: string;
            name: string;
            description: string;
            preview_image: string;
            is_active: number;
          }>();
        if (!existing) return errorResponse('Map not found.', 404);

        const nextName =
          typeof body.name === 'string' ? sanitizeText(body.name, 80, existing.name) : existing.name;
        const nextDesc =
          typeof body.description === 'string'
            ? sanitizeText(body.description, 300, '')
            : existing.description;
        let nextPreview = existing.preview_image;
        if (typeof body.preview_image === 'string') {
          const safeUrl = sanitizeSafeUrl(body.preview_image);
          if (!safeUrl) return errorResponse('Invalid preview image URL.', 400);
          nextPreview = safeUrl;
        }
        const nextActive =
          typeof body.is_active === 'boolean' ? (body.is_active ? 1 : 0) : existing.is_active;

        await env.DB.prepare(
          'UPDATE maps SET name = ?, description = ?, preview_image = ?, is_active = ? WHERE id = ?'
        )
          .bind(nextName, nextDesc, nextPreview, nextActive, mapId)
          .run();

        return jsonResponse({ ok: true });
      }
    }

    return errorResponse('API endpoint not found.', 404);
  } catch (err) {
    console.error('D1 API error:', err);
    return errorResponse('Database operation failed.', 500);
  }
}
