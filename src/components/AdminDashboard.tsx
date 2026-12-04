import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CloudCheck,
  CloudOff,
  Crown,
  Database,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  Filter,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_MAPS, PLAYER_COLORS } from '../constants/gameConfig';
import { isSupabaseConfigured, supabase, supabaseConfigReason } from '../lib/supabase';
import { offlineDb } from '../services/offlineDb';
import {
  flushPendingMatchQueue,
  getBundledDefaultQuestions,
  reconcileConfirmedRemoteMatches,
} from '../services/syncService';
import {
  CorrectOptionLetter,
  Difficulty,
  EventBranding,
  EventRecord,
  MapId,
  MatchSubmissionPayload,
  QuestionRecord,
  RacingMap,
} from '../types/game';

type AdminTab = 'questions' | 'history' | 'leaderboard' | 'events' | 'maps';

interface AdminDashboardProps {
  branding: EventBranding;
  questions: QuestionRecord[];
  maps: RacingMap[];
  events: EventRecord[];
  onRefreshData: () => Promise<void>;
  onSelectActiveEvent: (ev: EventRecord) => void;
  onUpdateBranding: (next: EventBranding) => void;
  onClose: () => void;
}

interface LocalAuthMeta {
  salt: string;
  hash: string;
}

async function hashPasscode(passcode: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${passcode}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLines(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

function isSafePreviewUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  branding,
  questions,
  maps,
  events,
  onRefreshData,
  onSelectActiveEvent,
  onUpdateBranding,
  onClose,
}) => {
  // Authentication state (password held only in memory, never localStorage)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [remoteConfigured, setRemoteConfigured] = useState<boolean | null>(null);
  const [localAuthMeta, setLocalAuthMeta] = useState<LocalAuthMeta | null>(null);

  const [adminPassword, setAdminPassword] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Change password modal state
  const [showChangePw, setShowChangePw] = useState<boolean>(false);
  const [currentPwInput, setCurrentPwInput] = useState<string>('');
  const [newPwInput, setNewPwInput] = useState<string>('');
  const [pwModalError, setPwModalError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('questions');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Questions state
  const [qSearch, setQSearch] = useState<string>('');
  const [qDiffFilter, setQDiffFilter] = useState<'all' | Difficulty>('all');
  const [qCatFilter, setQCatFilter] = useState<string>('all');
  const [editingQuestion, setEditingQuestion] = useState<QuestionRecord | null>(null);
  const [isNewQuestion, setIsNewQuestion] = useState<boolean>(false);

  // Matches & Leaderboard state
  const [matches, setMatches] = useState<MatchSubmissionPayload[]>([]);
  const [selectedMatchDetail, setSelectedMatchDetail] =
    useState<MatchSubmissionPayload | null>(null);
  const [mPlayerSearch, setMPlayerSearch] = useState<string>('');
  const [mDateFilter, setMDateFilter] = useState<string>('');
  const [mEventFilter, setMEventFilter] = useState<string>('all');
  const [mDiffFilter, setMDiffFilter] = useState<'all' | Difficulty>('all');
  const [mMapFilter, setMMapFilter] = useState<string>('all');
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [syncingNow, setSyncingNow] = useState<boolean>(false);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [lbMode, setLbMode] = useState<'daily' | 'event'>('daily');
  const [lbDiff, setLbDiff] = useState<'all' | Difficulty>('all');
  const [lbEventId, setLbEventId] = useState<string>(branding.eventId);

  // Event Management state
  const [newEventName, setNewEventName] = useState<string>('');
  const [newCenterName, setNewCenterName] = useState<string>(branding.centerName);

  // Map Editing state
  const [editingMap, setEditingMap] = useState<RacingMap | null>(null);

  const localDateKey = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  const formatDuration = (m: MatchSubmissionPayload): string => {
    let sec = typeof m.duration_seconds === 'number' ? m.duration_seconds : -1;
    if (sec < 0) {
      const sMs = Date.parse(m.started_at);
      const eMs = Date.parse(m.completed_at);
      sec = Number.isFinite(sMs) && Number.isFinite(eMs) ? Math.max(0, Math.round((eMs - sMs) / 1000)) : 0;
    }
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
  };

  const saveLocalAuthPasscode = useCallback(async (pw: string) => {
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const salt = Array.from(saltBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const hash = await hashPasscode(pw, salt);
    const meta = { salt, hash };
    await offlineDb.setMeta('local_admin_auth', meta);
    setLocalAuthMeta(meta);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initAuth() {
      const stored = await offlineDb.getMeta<LocalAuthMeta>('local_admin_auth');
      if (!cancelled) setLocalAuthMeta(stored);

      if (isSupabaseConfigured && supabase && navigator.onLine) {
        try {
          const { data, error } = await supabase.rpc('admin_status');
          if (!cancelled && !error && data && typeof data.is_configured === 'boolean') {
            setRemoteConfigured(data.is_configured);
          }
        } catch {
          // Offline or RPC unavailable
        }
      }
      if (!cancelled) setAuthChecking(false);
    }
    initAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMatchHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    const [localMatches, pendingMatches] = await Promise.all([
      offlineDb.getLocalMatches(),
      offlineDb.getPendingMatches(),
    ]);
    const pendingIds = new Set(pendingMatches.map((p) => p.id));
    setPendingSyncCount(pendingMatches.length);

    const enrichLocal = (m: MatchSubmissionPayload): MatchSubmissionPayload => {
      const isPending = pendingIds.has(m.id);
      const resolvedStatus =
        m.syncStatus ||
        (m.synced ? 'synced' : isPending ? (m.lastSyncError ? 'failed' : 'pending') : 'pending');
      return {
        ...m,
        event_name: m.event_name || events.find((e) => e.id === m.event_id)?.name || 'Event',
        map_name:
          m.map_name || maps.find((mp) => mp.id === m.map_id)?.name || String(m.map_id || 'Classic'),
        syncStatus: resolvedStatus,
      };
    };

    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      try {
        const { data: remoteMatches, error } = await supabase.rpc('admin_list_matches', {
          p_password: adminPassword,
        });

        if (!error && Array.isArray(remoteMatches)) {
          const normalized: MatchSubmissionPayload[] = remoteMatches.map(
            (m: Record<string, unknown>) => ({
              id: String(m.id),
              event_id: String(m.event_id || ''),
              event_name:
                String(m.event_name || '') ||
                events.find((e) => e.id === m.event_id)?.name ||
                'Event',
              map_id: String(m.map_id || 'classic'),
              map_name:
                String(m.map_name || '') ||
                maps.find((mp) => mp.id === m.map_id)?.name ||
                String(m.map_id || 'Classic'),
              difficulty: m.difficulty as Difficulty,
              player_count: Number(m.player_count),
              question_count: Number(m.question_count),
              status: 'completed',
              started_at: String(m.started_at),
              completed_at: String(m.completed_at),
              duration_seconds:
                typeof m.duration_seconds === 'number' ? m.duration_seconds : undefined,
              winner_player_id: String(m.winner_player_id || ''),
              players: Array.isArray(m.match_players) ? m.match_players : [],
              answer_logs: Array.isArray(m.answer_logs) ? m.answer_logs : [],
              synced: true,
              syncStatus: 'synced',
              lastSyncError: null,
            })
          );

          await reconcileConfirmedRemoteMatches(normalized);
          const remainingPending = await offlineDb.getPendingMatches();
          setPendingSyncCount(remainingPending.length);

          const remoteIds = new Set(normalized.map((r) => r.id));
          const merged = [
            ...normalized,
            ...localMatches.filter((l) => !remoteIds.has(l.id)).map(enrichLocal),
          ].sort(
            (a, b) =>
              new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
          );
          setMatches(merged);
          setHistoryLoading(false);
          return;
        }

        if (error) {
          setHistoryError(`Supabase history error: ${error.message}`);
        }
      } catch (err) {
        setHistoryError(
          err instanceof Error
            ? `Failed to fetch Supabase history: ${err.message}`
            : 'Failed to fetch Supabase history.'
        );
      }
    } else if (!isSupabaseConfigured) {
      setHistoryError(
        supabaseConfigReason || 'Supabase is not configured. Showing local browser history only.'
      );
    } else if (!navigator.onLine) {
      setHistoryError('Device is offline. Showing local IndexedDB history.');
    }

    setMatches(
      localMatches
        .map(enrichLocal)
        .sort(
          (a, b) =>
            new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
        )
    );
    setHistoryLoading(false);
  }, [adminPassword, events, maps]);

  const handleManualSyncNow = async () => {
    setSyncingNow(true);
    try {
      const res = await flushPendingMatchQueue();
      setPendingSyncCount(res.remainingCount);
      await loadMatchHistory();
      if (res.errors.length > 0) {
        setStatusBanner(
          `Sync completed with errors (${res.syncedCount} synced, ${res.failedCount} failed): ${res.errors[0]}`
        );
      } else if (res.syncedCount > 0) {
        setStatusBanner(`Successfully synced ${res.syncedCount} pending match(es) to Supabase.`);
      } else if (res.remainingCount === 0) {
        setStatusBanner('All completed matches are already synced with Supabase.');
      } else {
        setStatusBanner('Device is offline — pending matches remain queued for sync.');
      }
    } finally {
      setSyncingNow(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadMatchHistory();
    }
  }, [isAuthenticated, loadMatchHistory]);

  useEffect(() => {
    if (isAuthenticated && (activeTab === 'history' || activeTab === 'leaderboard')) {
      loadMatchHistory();
    }
  }, [activeTab, isAuthenticated, loadMatchHistory]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.trim().length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }

    setAuthLoading(true);
    try {
      if (isSupabaseConfigured && supabase && navigator.onLine && remoteConfigured !== null) {
        if (!remoteConfigured) {
          const { error } = await supabase.rpc('admin_claim_password', {
            p_password: passwordInput,
          });
          if (error) {
            setAuthError(error.message);
            return;
          }
          setRemoteConfigured(true);
        } else {
          const { data: verified, error } = await supabase.rpc('admin_verify_password', {
            p_password: passwordInput,
          });
          if (error) {
            setAuthError(error.message);
            return;
          }
          if (!verified) {
            setAuthError('Incorrect admin password.');
            return;
          }
        }
        await saveLocalAuthPasscode(passwordInput);
        setAdminPassword(passwordInput);
        setIsAuthenticated(true);
        setPasswordInput('');
        return;
      }

      // Offline or Local-Only Fallback
      if (!localAuthMeta) {
        await saveLocalAuthPasscode(passwordInput);
        setAdminPassword(passwordInput);
        setIsAuthenticated(true);
        setPasswordInput('');
      } else {
        const hash = await hashPasscode(passwordInput, localAuthMeta.salt);
        if (hash === localAuthMeta.hash) {
          setAdminPassword(passwordInput);
          setIsAuthenticated(true);
          setPasswordInput('');
        } else {
          setAuthError('Incorrect admin password.');
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwModalError(null);
    if (newPwInput.trim().length < 4) {
      setPwModalError('New password must be at least 4 characters.');
      return;
    }

    if (isSupabaseConfigured && supabase && navigator.onLine) {
      const { error } = await supabase.rpc('admin_change_password', {
        p_current_password: currentPwInput,
        p_new_password: newPwInput,
      });
      if (error) {
        setPwModalError(error.message);
        return;
      }
    } else if (localAuthMeta) {
      const hash = await hashPasscode(currentPwInput, localAuthMeta.salt);
      if (hash !== localAuthMeta.hash) {
        setPwModalError('Incorrect current password.');
        return;
      }
    }

    await saveLocalAuthPasscode(newPwInput);
    setAdminPassword(newPwInput);
    setCurrentPwInput('');
    setNewPwInput('');
    setShowChangePw(false);
    setStatusBanner('Admin password updated successfully.');
  };

  const handleLogout = () => {
    setAdminPassword('');
    setIsAuthenticated(false);
  };

  // Filtered Questions
  const categories = useMemo(
    () => Array.from(new Set(questions.map((q) => q.category))).sort(),
    [questions]
  );

  const filteredQuestions = useMemo(() => {
    const term = qSearch.trim().toLowerCase();
    return questions.filter((q) => {
      if (qDiffFilter !== 'all' && q.difficulty !== qDiffFilter) return false;
      if (qCatFilter !== 'all' && q.category !== qCatFilter) return false;
      if (
        term &&
        !q.question_text.toLowerCase().includes(term) &&
        !q.category.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [qCatFilter, qDiffFilter, qSearch, questions]);

  // Question CRUD
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;

    await offlineDb.upsertCachedQuestion(editingQuestion);
    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      await supabase.rpc('admin_upsert_questions', {
        p_password: adminPassword,
        p_questions: [editingQuestion],
      });
    }
    setEditingQuestion(null);
    setIsNewQuestion(false);
    setStatusBanner('Question saved successfully.');
    await onRefreshData();
  };

  const handleToggleQuestionActive = async (q: QuestionRecord) => {
    const updated = { ...q, is_active: !q.is_active };
    await offlineDb.upsertCachedQuestion(updated);
    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      await supabase.rpc('admin_toggle_question', {
        p_password: adminPassword,
        p_id: q.id,
        p_is_active: updated.is_active,
      });
    }
    await onRefreshData();
  };

  const handleSeedBundledToSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setStatusBanner('Configure Supabase environment variables first to sync remotely.');
      return;
    }
    const bundled = getBundledDefaultQuestions();
    for (let i = 0; i < bundled.length; i += 100) {
      const chunk = bundled.slice(i, i + 100);
      const { error } = await supabase.rpc('admin_upsert_questions', {
        p_password: adminPassword,
        p_questions: chunk,
      });
      if (error) {
        setStatusBanner(`Sync error: ${error.message}`);
        return;
      }
    }
    setStatusBanner(`Synced ${bundled.length} questions to Supabase.`);
    await onRefreshData();
  };

  const handleExportQuestionsCsv = () => {
    const header = [
      'question_text',
      'option_a',
      'option_b',
      'option_c',
      'option_d',
      'correct_option',
      'difficulty',
      'category',
      'explanation',
      'is_active',
    ];
    const rows = filteredQuestions.map((q) =>
      [
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.correct_option,
        q.difficulty,
        q.category,
        q.explanation,
        q.is_active,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-buzzer-questions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportQuestionsCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvLines(text);
    if (rows.length < 2) {
      setStatusBanner('CSV file is empty or missing rows.');
      return;
    }
    const headers = rows[0].map((h) => h.toLowerCase());
    const colIdx = (name: string, fallback: number) => {
      const found = headers.indexOf(name);
      return found >= 0 ? found : fallback;
    };

    const imported: QuestionRecord[] = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const qText = cols[colIdx('question_text', 0)];
      if (!qText) continue;
      const diffRaw = (cols[colIdx('difficulty', 6)] || 'easy').toLowerCase();
      const difficulty: Difficulty =
        diffRaw === 'medium' || diffRaw === 'hard' ? diffRaw : 'easy';
      const corrRaw = (cols[colIdx('correct_option', 5)] || 'A').toUpperCase();
      const correct_option: CorrectOptionLetter =
        corrRaw === 'B' || corrRaw === 'C' || corrRaw === 'D' ? corrRaw : 'A';

      imported.push({
        id: crypto.randomUUID(),
        question_text: qText,
        option_a: cols[colIdx('option_a', 1)] || 'Option A',
        option_b: cols[colIdx('option_b', 2)] || 'Option B',
        option_c: cols[colIdx('option_c', 3)] || 'Option C',
        option_d: cols[colIdx('option_d', 4)] || 'Option D',
        correct_option,
        difficulty,
        category: cols[colIdx('category', 7)] || 'Vocabulary',
        explanation: cols[colIdx('explanation', 8)] || '',
        image_url: null,
        is_active: true,
      });
    }

    if (imported.length > 0) {
      for (const item of imported) {
        await offlineDb.upsertCachedQuestion(item);
      }
      if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
        await supabase.rpc('admin_upsert_questions', {
          p_password: adminPassword,
          p_questions: imported,
        });
      }
      setStatusBanner(`Imported ${imported.length} questions from CSV.`);
      await onRefreshData();
    }
    e.target.value = '';
  };

  // Filtered Match History
  const filteredMatches = useMemo(() => {
    const searchTerm = mPlayerSearch.trim().toLowerCase();
    return matches.filter((m) => {
      if (mDateFilter && localDateKey(m.completed_at) !== mDateFilter) return false;
      if (mEventFilter !== 'all' && m.event_id !== mEventFilter) return false;
      if (mDiffFilter !== 'all' && m.difficulty !== mDiffFilter) return false;
      if (mMapFilter !== 'all' && m.map_id !== mMapFilter) return false;
      if (
        searchTerm &&
        !m.players.some((p) => p.nickname.toLowerCase().includes(searchTerm)) &&
        !(m.event_name || '').toLowerCase().includes(searchTerm)
      ) {
        return false;
      }
      return true;
    });
  }, [mDateFilter, mDiffFilter, mEventFilter, mMapFilter, mPlayerSearch, matches]);

  const handleExportMatchesCsv = () => {
    const header = [
      'match_id',
      'started_at',
      'completed_at',
      'duration_seconds',
      'event_name',
      'map_name',
      'difficulty',
      'player_count',
      'ranking',
      'is_winner',
      'nickname',
      'player_color',
      'final_score',
      'correct_answers',
      'incorrect_answers',
      'final_distance',
      'sync_status',
    ];
    const rows: string[] = [];
    for (const m of filteredMatches) {
      const sortedPlayers = [...m.players].sort((a, b) => a.ranking - b.ranking);
      for (const p of sortedPlayers) {
        const isWinner =
          typeof p.is_winner === 'boolean'
            ? p.is_winner
            : p.id === m.winner_player_id || p.ranking === 1;
        rows.push(
          [
            m.id,
            m.started_at,
            m.completed_at,
            formatDuration(m),
            m.event_name || '',
            m.map_name || m.map_id,
            m.difficulty,
            m.player_count,
            p.ranking,
            isWinner ? 'YES' : 'NO',
            p.nickname,
            p.player_color,
            p.final_score,
            p.correct_answers,
            p.incorrect_answers,
            p.final_distance,
            m.syncStatus || (m.synced ? 'synced' : 'pending'),
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    }
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `match-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Leaderboard Computation
  const leaderboardRows = useMemo(() => {
    const todayLocal = localDateKey(new Date().toISOString());
    const scopedMatches = matches.filter((m) => {
      if (lbDiff !== 'all' && m.difficulty !== lbDiff) return false;
      if (lbMode === 'daily' && localDateKey(m.completed_at) !== todayLocal) return false;
      if (lbMode === 'event' && lbEventId && m.event_id !== lbEventId) return false;
      return true;
    });

    const entries = scopedMatches.flatMap((m) =>
      m.players.map((p) => ({
        key: `${m.id}-${p.id}`,
        nickname: p.nickname,
        color: p.player_color,
        score: p.final_score,
        correct: p.correct_answers,
        distance: p.final_distance,
        difficulty: m.difficulty,
        mapName: m.map_name || m.map_id,
        date: m.completed_at,
      }))
    );

    return entries.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.distance !== a.distance) return b.distance - a.distance;
      return b.correct - a.correct;
    });
  }, [lbDiff, lbEventId, lbMode, matches]);

  // Event Creation
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;
    const ev: EventRecord = {
      id: crypto.randomUUID(),
      name: newEventName.trim(),
      center_name: newCenterName.trim() || 'English Buzzer Racing',
      created_at: new Date().toISOString(),
    };
    await offlineDb.upsertCachedEvent(ev);
    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      await supabase.rpc('admin_create_event', {
        p_password: adminPassword,
        p_event: ev,
      });
    }
    setNewEventName('');
    setStatusBanner(`Created event "${ev.name}".`);
    await onRefreshData();
  };

  // Map Management
  const handleToggleMapActive = async (m: RacingMap) => {
    const activeCount = maps.filter((x) => x.is_active).length;
    if (m.is_active && activeCount <= 1) {
      setStatusBanner('At least 1 racing map must remain active.');
      return;
    }
    const updated = { ...m, is_active: !m.is_active };
    await offlineDb.upsertCachedMap(updated);
    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      await supabase.rpc('admin_update_map', {
        p_password: adminPassword,
        p_map: updated,
      });
    }
    await onRefreshData();
  };

  const handleSaveMapEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMap) return;
    if (!isSafePreviewUrl(editingMap.preview_image)) {
      setStatusBanner('Preview image must be a valid https:// or local /src/... path.');
      return;
    }
    await offlineDb.upsertCachedMap(editingMap);
    if (isSupabaseConfigured && supabase && navigator.onLine && adminPassword) {
      await supabase.rpc('admin_update_map', {
        p_password: adminPassword,
        p_map: editingMap,
      });
    }
    setEditingMap(null);
    setStatusBanner('Map updated successfully.');
    await onRefreshData();
  };

  if (authChecking) {
    return (
      <div className="min-h-dvh bg-slate-100 flex items-center justify-center p-6">
        <div className="text-sm font-bold text-slate-600">Checking admin session...</div>
      </div>
    );
  }

  // LOGIN SCREEN (Password-only, no email required)
  if (!isAuthenticated) {
    const isRemoteMode = isSupabaseConfigured && navigator.onLine && remoteConfigured !== null;
    const isFirstTimeSetup = isRemoteMode ? !remoteConfigured : !localAuthMeta;

    return (
      <div className="min-h-dvh w-full bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900">Admin Dashboard</h1>
                <p className="text-xs text-slate-500">
                  {isFirstTimeSetup
                    ? 'Create an admin password (first-time setup)'
                    : 'Enter your admin password to continue'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Back to game"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {!isSupabaseConfigured && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                Running in <strong>Local Offline Mode</strong>. Connect Supabase in{' '}
                <code className="font-mono">.env</code> for cloud sync across iPads.
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isFirstTimeSetup
                  ? 'New Admin Password (min 4 chars)'
                  : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                minLength={4}
                autoFocus
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-black text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : isFirstTimeSetup
                ? 'Save Password & Open Admin'
                : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-slate-100 flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Game
          </button>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-black text-slate-900">Admin Console</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleManualSyncNow}
            disabled={syncingNow}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer transition ${
              pendingSyncCount > 0
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            } disabled:opacity-60`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
            {syncingNow
              ? 'Syncing...'
              : pendingSyncCount > 0
              ? `Sync Now (${pendingSyncCount})`
              : 'Sync Now'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPwModalError(null);
              setCurrentPwInput('');
              setNewPwInput('');
              setShowChangePw(true);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            Change Password
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Lock Admin
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-2 flex items-center gap-2 overflow-x-auto shrink-0">
        {(
          [
            { id: 'questions', label: 'Question Management', icon: Database },
            { id: 'history', label: 'Match History', icon: Calendar },
            { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
            { id: 'events', label: 'Event Management', icon: Filter },
            { id: 'maps', label: 'Map Management', icon: MapPin },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-extrabold whitespace-nowrap shrink-0 transition cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.id === 'history' && pendingSyncCount > 0 && (
                <span className="ml-1 rounded-full bg-amber-400 text-slate-950 px-1.5 py-0.5 text-[10px] font-black">
                  {pendingSyncCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {statusBanner && (
        <div className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-3">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 flex items-center justify-between text-xs font-bold text-emerald-900">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        {/* MODULE 1: QUESTION MANAGEMENT */}
        {activeTab === 'questions' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Question Bank ({questions.length} Total · {filteredQuestions.length} Shown)
                </h2>
                <p className="text-xs text-slate-500">
                  Search, filter, create, edit, deactivate, or CSV import/export questions.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={handleSeedBundledToSupabase}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    Sync 300 Built-in to Supabase
                  </button>
                )}
                <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Import CSV
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleImportQuestionsCsv}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleExportQuestionsCsv}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewQuestion(true);
                    setEditingQuestion({
                      id: crypto.randomUUID(),
                      question_text: '',
                      option_a: '',
                      option_b: '',
                      option_c: '',
                      option_d: '',
                      correct_option: 'A',
                      explanation: '',
                      difficulty: 'easy',
                      category: 'Vocabulary',
                      image_url: null,
                      is_active: true,
                    });
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  New Question
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={qSearch}
                  onChange={(e) => setQSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm font-semibold text-slate-900"
                />
              </div>
              <select
                value={qDiffFilter}
                onChange={(e) => setQDiffFilter(e.target.value as 'all' | Difficulty)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800 bg-white"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select
                value={qCatFilter}
                onChange={(e) => setQCatFilter(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800 bg-white"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Questions Table */}
            <div className="overflow-x-auto max-h-[55vh] overflow-y-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                  <tr>
                    <th className="p-3 font-extrabold">Question</th>
                    <th className="p-3 font-extrabold">Difficulty</th>
                    <th className="p-3 font-extrabold">Category</th>
                    <th className="p-3 font-extrabold">Correct</th>
                    <th className="p-3 font-extrabold">Status</th>
                    <th className="p-3 font-extrabold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredQuestions.slice(0, 150).map((q) => (
                    <tr key={q.id} className={q.is_active ? 'bg-white' : 'bg-slate-50 opacity-60'}>
                      <td className="p-3 font-semibold text-slate-900 max-w-md">{q.question_text}</td>
                      <td className="p-3 capitalize font-bold text-slate-700">{q.difficulty}</td>
                      <td className="p-3 text-slate-600">{q.category}</td>
                      <td className="p-3 font-black text-emerald-700">{q.correct_option}</td>
                      <td className="p-3 font-bold">
                        {q.is_active ? 'Active' : 'Inactive'}
                      </td>
                      <td className="p-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewQuestion(false);
                            setEditingQuestion(q);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleQuestionActive(q)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          title={q.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {q.is_active ? (
                            <ToggleRight className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODULE 2: MATCH HISTORY */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Completed Matches ({filteredMatches.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Search by player name, filter by date, event, difficulty, or map, inspect answer logs, and export to CSV.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => loadMatchHistory()}
                  disabled={historyLoading}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleManualSyncNow}
                  disabled={syncingNow}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60 ${
                    pendingSyncCount > 0
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
                  {syncingNow
                    ? 'Syncing...'
                    : pendingSyncCount > 0
                    ? `Sync Now (${pendingSyncCount} Pending)`
                    : 'Sync Now'}
                </button>
                <button
                  type="button"
                  onClick={handleExportMatchesCsv}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Export Results CSV
                </button>
              </div>
            </div>

            {/* Database Sync Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 font-extrabold ${
                    isSupabaseConfigured && navigator.onLine
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {isSupabaseConfigured && navigator.onLine ? (
                    <CloudCheck className="w-4 h-4" />
                  ) : (
                    <CloudOff className="w-4 h-4" />
                  )}
                  {!isSupabaseConfigured
                    ? 'Supabase Not Configured (Local Mode)'
                    : navigator.onLine
                    ? 'Supabase Connected'
                    : 'Offline (IndexedDB Active)'}
                </span>
                <span className="text-slate-400">|</span>
                <span
                  className={`font-bold ${
                    pendingSyncCount > 0 ? 'text-amber-700' : 'text-slate-600'
                  }`}
                >
                  Pending Sync Queue: {pendingSyncCount}
                </span>
              </div>
              {historyError && (
                <div className="flex items-center gap-1.5 font-bold text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{historyError}</span>
                </div>
              )}
            </div>

            {/* Search & Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mPlayerSearch}
                  onChange={(e) => setMPlayerSearch(e.target.value)}
                  placeholder="Search player name..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm font-semibold text-slate-900"
                />
              </div>
              <input
                type="date"
                value={mDateFilter}
                onChange={(e) => setMDateFilter(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800"
              />
              <select
                value={mEventFilter}
                onChange={(e) => setMEventFilter(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800 bg-white"
              >
                <option value="all">All Events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name}
                  </option>
                ))}
              </select>
              <select
                value={mDiffFilter}
                onChange={(e) => setMDiffFilter(e.target.value as 'all' | Difficulty)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800 bg-white"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select
                value={mMapFilter}
                onChange={(e) => setMMapFilter(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800 bg-white"
              >
                <option value="all">All Maps</option>
                {(maps.length > 0 ? maps : DEFAULT_MAPS).map((mp) => (
                  <option key={mp.id} value={mp.id}>
                    {mp.name}
                  </option>
                ))}
              </select>
            </div>

            {filteredMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm font-semibold text-slate-500">
                No completed matches match the current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMatches.map((m) => {
                  const status =
                    m.syncStatus || (m.synced ? 'synced' : m.lastSyncError ? 'failed' : 'pending');
                  const sortedPlayers = [...m.players].sort((a, b) => a.ranking - b.ranking);

                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-white"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                          <span className="text-slate-900 font-black">
                            {new Date(m.completed_at).toLocaleString()}
                          </span>
                          <span>·</span>
                          <span>Duration: {formatDuration(m)}</span>
                          <span>·</span>
                          <span className="text-blue-700 font-extrabold">
                            {m.event_name || 'Event'}
                          </span>
                          <span>·</span>
                          <span className="capitalize px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                            {m.difficulty}
                          </span>
                          <span>·</span>
                          <span>{m.map_name || m.map_id}</span>
                          <span>·</span>
                          <span>{m.player_count} Players</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {status === 'synced' && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                              <CloudCheck className="w-3.5 h-3.5" />
                              Saved
                            </span>
                          )}
                          {status === 'pending' && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-extrabold text-amber-800">
                              <CloudOff className="w-3.5 h-3.5" />
                              Pending Sync
                            </span>
                          )}
                          {status === 'failed' && (
                            <span
                              title={m.lastSyncError || 'Sync failed'}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-extrabold text-rose-700"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Failed — Retry Required
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedMatchDetail(m)}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                            Answer Logs ({m.answer_logs.length})
                          </button>
                        </div>
                      </div>

                      {status === 'failed' && m.lastSyncError && (
                        <div className="text-xs font-semibold text-rose-700 bg-rose-50 rounded-xl px-3 py-1.5">
                          Sync error: {m.lastSyncError}
                        </div>
                      )}

                      <div className="overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2 px-3 font-extrabold">Rank</th>
                              <th className="py-2 px-3 font-extrabold">Player</th>
                              <th className="py-2 px-3 font-extrabold">Score</th>
                              <th className="py-2 px-3 font-extrabold">Correct</th>
                              <th className="py-2 px-3 font-extrabold">Incorrect</th>
                              <th className="py-2 px-3 font-extrabold">Distance</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sortedPlayers.map((p) => {
                              const colorObj =
                                PLAYER_COLORS.find((c) => c.id === p.player_color) ||
                                PLAYER_COLORS[0];
                              const isWinner =
                                typeof p.is_winner === 'boolean'
                                  ? p.is_winner
                                  : p.id === m.winner_player_id || p.ranking === 1;
                              return (
                                <tr
                                  key={p.id}
                                  className={isWinner ? 'bg-amber-50/40' : 'bg-white'}
                                >
                                  <td className="py-2 px-3 font-black text-slate-900 tabular-nums whitespace-nowrap">
                                    #{p.ranking}{' '}
                                    {isWinner && (
                                      <span className="ml-1 inline-flex items-center gap-0.5 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                                        <Crown className="w-3 h-3" />
                                        WINNER
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 px-3 font-extrabold text-slate-900">
                                    <span className="inline-flex items-center gap-2">
                                      <span
                                        className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                                        style={{ backgroundColor: colorObj.hex }}
                                      />
                                      <span>{p.nickname}</span>
                                    </span>
                                  </td>
                                  <td className="py-2 px-3 font-black text-blue-600 tabular-nums">
                                    {p.final_score} pt
                                  </td>
                                  <td className="py-2 px-3 font-bold text-emerald-700 tabular-nums">
                                    {p.correct_answers}
                                  </td>
                                  <td className="py-2 px-3 font-bold text-rose-600 tabular-nums">
                                    {p.incorrect_answers}
                                  </td>
                                  <td className="py-2 px-3 font-bold text-slate-700 tabular-nums">
                                    {p.final_distance}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MODULE 3: LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setLbMode('daily')}
                  className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                    lbMode === 'daily' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Daily Leaderboard
                </button>
                <button
                  type="button"
                  onClick={() => setLbMode('event')}
                  className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                    lbMode === 'event' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Event Leaderboard
                </button>
              </div>

              <div className="flex items-center gap-2">
                {lbMode === 'event' && (
                  <select
                    value={lbEventId}
                    onChange={(e) => setLbEventId(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  value={lbDiff}
                  onChange={(e) => setLbDiff(e.target.value as 'all' | Difficulty)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                >
                  <option value="all">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {leaderboardRows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm font-semibold text-slate-500">
                No leaderboard entries match these filters yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="p-3 font-extrabold">Rank</th>
                      <th className="p-3 font-extrabold">Player</th>
                      <th className="p-3 font-extrabold">Score</th>
                      <th className="p-3 font-extrabold">Correct</th>
                      <th className="p-3 font-extrabold">Distance</th>
                      <th className="p-3 font-extrabold">Difficulty</th>
                      <th className="p-3 font-extrabold">Map</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaderboardRows.slice(0, 50).map((row, idx) => (
                      <tr key={row.key}>
                        <td className="p-3 font-black text-slate-900 tabular-nums">#{idx + 1}</td>
                        <td className="p-3 font-extrabold text-slate-900">{row.nickname}</td>
                        <td className="p-3 font-black text-blue-600 tabular-nums">{row.score} pt</td>
                        <td className="p-3 font-bold text-emerald-700 tabular-nums">{row.correct}</td>
                        <td className="p-3 font-bold text-slate-700 tabular-nums">{row.distance}</td>
                        <td className="p-3 capitalize font-semibold">{row.difficulty}</td>
                        <td className="p-3 text-slate-600">{row.mapName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* MODULE 4: EVENT MANAGEMENT */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-5">
              <form
                onSubmit={handleCreateEvent}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4 h-fit"
              >
                <h2 className="text-lg font-black text-slate-900">Create Event</h2>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Event Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newEventName}
                    onChange={(e) => setNewEventName(e.target.value)}
                    placeholder="Summer English Cup 2026"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    English Center Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newCenterName}
                    onChange={(e) => setNewCenterName(e.target.value)}
                    placeholder="English Buzzer Racing"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-black text-sm hover:bg-blue-700 cursor-pointer"
                >
                  Create Event
                </button>
              </form>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h2 className="text-base font-black text-slate-900">Default Event Theme</h2>
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  Sets the seasonal theme shown on the Splash Screen and Main Menu.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {maps
                    .filter((m) => m.is_active)
                    .map((mp) => {
                      const isCurrentTheme = (branding.defaultTheme || 'classic') === mp.id;
                      return (
                        <button
                          key={mp.id}
                          type="button"
                          onClick={() => {
                            onUpdateBranding({
                              ...branding,
                              defaultTheme: mp.id as MapId,
                            });
                            setStatusBanner(`Default event theme set to "${mp.name}".`);
                          }}
                          className={`rounded-xl border-2 p-2 text-left transition cursor-pointer flex items-center gap-2 ${
                            isCurrentTheme
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 hover:border-slate-300 text-slate-800'
                          }`}
                        >
                          <img
                            src={mp.preview_image}
                            alt={mp.name}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 bg-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-xs font-black leading-tight truncate">
                            {mp.name}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3 h-fit">
              <h2 className="text-lg font-black text-slate-900">Events ({events.length})</h2>
              {events.map((ev) => {
                const evMatches = matches.filter((m) => m.event_id === ev.id);
                const participants = evMatches.reduce((sum, m) => sum + m.player_count, 0);
                const isSelected = branding.eventId === ev.id;
                return (
                  <div
                    key={ev.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected ? 'border-blue-500 bg-blue-50/40' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-base font-black text-slate-900">{ev.name}</div>
                      <div className="text-xs font-semibold text-slate-500">
                        {ev.center_name} · {evMatches.length} matches · {participants} participants
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectActiveEvent(ev);
                        setStatusBanner(`Active event switched to "${ev.name}".`);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isSelected ? 'Active Event' : 'Set Active'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODULE 5: MAP MANAGEMENT */}
        {activeTab === 'maps' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Racing Maps ({maps.length})</h2>
              <p className="text-xs text-slate-500">
                Enable or disable maps, or customize map titles and preview images.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {maps.map((mp) => (
                <div
                  key={mp.id}
                  className={`rounded-2xl border-2 overflow-hidden flex flex-col ${
                    mp.is_active ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-65'
                  }`}
                >
                  <img
                    src={mp.preview_image}
                    alt={mp.name}
                    className="h-32 w-full object-cover bg-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-base font-black text-slate-900">{mp.name}</div>
                      <p className="text-xs text-slate-600 mt-0.5">{mp.description}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setEditingMap(mp)}
                        className="flex items-center gap-1 text-xs font-extrabold text-blue-600 hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit Map
                      </button>
                      <div className="flex items-center gap-1.5">
                        {mp.is_active && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBranding({
                                ...branding,
                                defaultTheme: mp.id as MapId,
                              });
                              setStatusBanner(`Default event theme set to "${mp.name}".`);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                              (branding.defaultTheme || 'classic') === mp.id
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {(branding.defaultTheme || 'classic') === mp.id
                              ? 'Default Theme'
                              : 'Set Theme'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleMapActive(mp)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            mp.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {mp.is_active ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* QUESTION CREATE / EDIT MODAL */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveQuestion}
            className="w-full max-w-xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-3.5 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                {isNewQuestion ? 'Create Question' : 'Edit Question'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Question Text</label>
              <textarea
                required
                rows={2}
                value={editingQuestion.question_text}
                onChange={(e) =>
                  setEditingQuestion({ ...editingQuestion, question_text: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['a', 'b', 'c', 'd'] as const).map((letter) => (
                <div key={letter}>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Option {letter.toUpperCase()}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingQuestion[`option_${letter}`]}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        [`option_${letter}`]: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Correct Option</label>
                <select
                  value={editingQuestion.correct_option}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      correct_option: e.target.value as CorrectOptionLetter,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold bg-white"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={editingQuestion.difficulty}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      difficulty: e.target.value as Difficulty,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold bg-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={editingQuestion.category}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Explanation</label>
              <input
                type="text"
                value={editingQuestion.explanation}
                onChange={(e) =>
                  setEditingQuestion({ ...editingQuestion, explanation: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700 cursor-pointer"
              >
                Save Question
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MATCH ANSWER LOGS MODAL */}
      {selectedMatchDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85dvh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">Match Answer Logs</h3>
                <p className="text-xs text-slate-500">
                  {new Date(selectedMatchDetail.completed_at).toLocaleString()} ·{' '}
                  {selectedMatchDetail.map_name || selectedMatchDetail.map_id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatchDetail(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="p-3 font-extrabold">Player</th>
                    <th className="p-3 font-extrabold">Selected Answer</th>
                    <th className="p-3 font-extrabold">Result</th>
                    <th className="p-3 font-extrabold">Buzz Speed</th>
                    <th className="p-3 font-extrabold">Answer Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedMatchDetail.answer_logs.map((log) => {
                    const pName =
                      log.player_nickname ||
                      selectedMatchDetail.players.find((p) => p.id === log.player_id)?.nickname ||
                      'Player';
                    return (
                      <tr key={log.id}>
                        <td className="p-3 font-bold text-slate-900">{pName}</td>
                        <td className="p-3 text-slate-700">{log.selected_answer}</td>
                        <td className="p-3 font-extrabold">
                          {log.is_correct ? (
                            <span className="text-emerald-700">Correct</span>
                          ) : (
                            <span className="text-rose-600">Incorrect</span>
                          )}
                        </td>
                        <td className="p-3 tabular-nums">{log.buzzer_response_time} ms</td>
                        <td className="p-3 tabular-nums">{log.answer_response_time} ms</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MAP MODAL */}
      {editingMap && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMapEdit}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">Edit Map</h3>
              <button
                type="button"
                onClick={() => setEditingMap(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Map Name</label>
              <input
                type="text"
                required
                value={editingMap.name}
                onChange={(e) => setEditingMap({ ...editingMap, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={editingMap.description}
                onChange={(e) => setEditingMap({ ...editingMap, description: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Preview Image URL
              </label>
              <input
                type="text"
                required
                value={editingMap.preview_image}
                onChange={(e) =>
                  setEditingMap({ ...editingMap, preview_image: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMap(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700 cursor-pointer"
              >
                Save Map
              </button>
            </div>
          </form>
        </div>
      )}
      {/* CHANGE ADMIN PASSWORD MODAL */}
      {showChangePw && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleChangePassword}
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">Change Admin Password</h3>
              <button
                type="button"
                onClick={() => setShowChangePw(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {pwModalError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">
                {pwModalError}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPwInput}
                onChange={(e) => setCurrentPwInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                New Password (min 4 chars)
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={newPwInput}
                onChange={(e) => setNewPwInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowChangePw(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700 cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
