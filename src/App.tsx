import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { GameArena } from './components/GameArena';
import { OfflineIndicator } from './components/PWAComponents';
import { ResultScreen } from './components/ResultScreen';
import { SetupScreen } from './components/SetupScreen';
import {
  DEFAULT_BRANDING,
  DEFAULT_EVENTS,
  DEFAULT_MAPS,
  DEFAULT_PLAYERS,
} from './constants/gameConfig';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { offlineDb } from './services/offlineDb';
import {
  flushPendingMatchQueue,
  loadEventsWithOfflineFallback,
  loadMapsWithOfflineFallback,
  loadQuestionsWithOfflineFallback,
  saveAndSyncMatchResult,
} from './services/syncService';
import {
  ActiveQuestion,
  EventBranding,
  EventRecord,
  MatchSettings,
  MatchSubmissionPayload,
  PlayerState,
  QuestionRecord,
  RacingMap,
} from './types/game';
import { getTrackLength, prepareQuestionDeckFromBank } from './utils/questions';
import { soundEngine } from './utils/sound';

const BRANDING_STORAGE_KEY = 'ebr_event_branding_v2';

type AppScreen = 'SETUP' | 'PLAYING' | 'RESULT' | 'ADMIN';

function loadStoredBranding(): EventBranding {
  try {
    const raw = localStorage.getItem(BRANDING_STORAGE_KEY);
    if (!raw) return DEFAULT_BRANDING;
    return { ...DEFAULT_BRANDING, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRANDING;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [screen, setScreen] = useState<AppScreen>('SETUP');
  const [matchKey, setMatchKey] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);
  const [branding, setBranding] = useState<EventBranding>(() => loadStoredBranding());

  const [questionsBank, setQuestionsBank] = useState<QuestionRecord[]>([]);
  const [maps, setMaps] = useState<RacingMap[]>(DEFAULT_MAPS);
  const [events, setEvents] = useState<EventRecord[]>(DEFAULT_EVENTS);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [lastSyncStatus, setLastSyncStatus] = useState<'synced' | 'queued' | 'syncing'>('synced');

  const [settings, setSettings] = useState<MatchSettings>({
    playerCount: 2,
    difficulty: 'easy',
    questionCount: 10,
    mapId: 'classic',
    reverse3PlayerSeating: false,
    players: DEFAULT_PLAYERS,
  });

  const [activeMatchId, setActiveMatchId] = useState<string>('');
  const [activeMatchStart, setActiveMatchStart] = useState<string>('');
  const [activeDeck, setActiveDeck] = useState<ActiveQuestion[]>([]);
  const [initialRacePlayers, setInitialRacePlayers] = useState<PlayerState[]>([]);
  const [finalRacePlayers, setFinalRacePlayers] = useState<PlayerState[]>([]);

  const refreshAllData = useCallback(async () => {
    const [loadedQ, loadedM, loadedE, pending] = await Promise.all([
      loadQuestionsWithOfflineFallback(),
      loadMapsWithOfflineFallback(true),
      loadEventsWithOfflineFallback(),
      offlineDb.getPendingMatches(),
    ]);
    setQuestionsBank(loadedQ);
    setMaps(loadedM);
    setEvents(loadedE);
    setPendingSyncCount(pending.length);
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Auto-flush IndexedDB offline queue whenever connectivity returns
  const syncPendingMatches = useCallback(async () => {
    const res = await flushPendingMatchQueue();
    setPendingSyncCount(res.remainingCount);
    if (res.syncedCount > 0) {
      setLastSyncStatus('synced');
    }
  }, []);

  useEffect(() => {
    if (isOnline) {
      syncPendingMatches();
    }
  }, [isOnline, syncPendingMatches]);

  useEffect(() => {
    try {
      localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(branding));
    } catch {
      // Ignore quota errors
    }
  }, [branding]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleSelectEvent = (ev: EventRecord) => {
    setBranding((prev) => ({
      ...prev,
      eventId: ev.id,
      eventName: ev.name,
      centerName: ev.center_name,
    }));
  };

  const launchNewRace = async () => {
    soundEngine.unlock();
    const bank =
      questionsBank.length > 0 ? questionsBank : await loadQuestionsWithOfflineFallback();
    const deck = prepareQuestionDeckFromBank(
      bank,
      settings.difficulty,
      settings.questionCount
    );

    const newMatchId = crypto.randomUUID();
    const freshPlayers: PlayerState[] = settings.players
      .slice(0, settings.playerCount)
      .map((cfg) => ({
        ...cfg,
        uuid: crypto.randomUUID(),
        nickname: cfg.nickname.trim() || `Player ${cfg.id}`,
        position: 0,
        score: 0,
        correctCount: 0,
        incorrectCount: 0,
        attemptCount: 0,
        streak: 0,
        nitroTriggeredCount: 0,
        lastMovedAt: 0,
        justNitros: false,
      }));

    setActiveMatchId(newMatchId);
    setActiveMatchStart(new Date().toISOString());
    setActiveDeck(deck);
    setInitialRacePlayers(freshPlayers);
    setFinalRacePlayers([]);
    setMatchKey((k) => k + 1);
    setScreen('PLAYING');
  };

  const handleFinishRace = async (
    playersAtEnd: PlayerState[],
    submission: MatchSubmissionPayload
  ) => {
    setFinalRacePlayers(playersAtEnd);
    setLastSyncStatus('syncing');
    setScreen('RESULT');

    const result = await saveAndSyncMatchResult(submission);
    setPendingSyncCount(result.pendingCount);
    setLastSyncStatus(result.synced ? 'synced' : 'queued');
  };

  const handleExitToSetup = () => {
    setActiveDeck([]);
    setInitialRacePlayers([]);
    setFinalRacePlayers([]);
    setScreen('SETUP');
  };

  const selectedMap =
    maps.find((m) => m.id === settings.mapId && m.is_active) ||
    maps.find((m) => m.is_active) ||
    DEFAULT_MAPS[0];

  const trackLength = getTrackLength(settings.questionCount);

  return (
    <>
      {screen === 'SETUP' && (
        <SetupScreen
          settings={settings}
          branding={branding}
          maps={maps}
          events={events}
          muted={muted}
          pendingSyncCount={pendingSyncCount}
          isOnline={isOnline}
          onToggleMute={handleToggleMute}
          onUpdateSettings={setSettings}
          onSelectEvent={handleSelectEvent}
          onSyncNow={syncPendingMatches}
          onOpenAdmin={() => setScreen('ADMIN')}
          onStartRace={launchNewRace}
        />
      )}

      {screen === 'PLAYING' && activeDeck.length > 0 && (
        <GameArena
          key={matchKey}
          matchId={activeMatchId}
          startedAt={activeMatchStart}
          initialPlayers={initialRacePlayers}
          deck={activeDeck}
          questionBank={questionsBank}
          difficulty={settings.difficulty}
          racingMap={selectedMap}
          trackLength={trackLength}
          branding={branding}
          muted={muted}
          onToggleMute={handleToggleMute}
          onRestartMatch={launchNewRace}
          onExitToSetup={handleExitToSetup}
          onFinishRace={handleFinishRace}
        />
      )}

      {screen === 'RESULT' && (
        <ResultScreen
          players={finalRacePlayers}
          trackLength={trackLength}
          racingMap={selectedMap}
          branding={branding}
          syncStatus={lastSyncStatus}
          onPlayAgain={launchNewRace}
          onNewMatch={handleExitToSetup}
          onHome={handleExitToSetup}
        />
      )}

      {screen === 'ADMIN' && (
        <AdminDashboard
          branding={branding}
          questions={questionsBank}
          maps={maps}
          events={events}
          onRefreshData={refreshAllData}
          onSelectActiveEvent={handleSelectEvent}
          onUpdateBranding={setBranding}
          onClose={() => setScreen('SETUP')}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
