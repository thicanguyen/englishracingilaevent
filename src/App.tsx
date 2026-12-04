import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { GameArena } from './components/GameArena';
import { HowToPlayScreen } from './components/HowToPlayScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { MainMenu } from './components/MainMenu';
import { OfflineIndicator } from './components/PWAComponents';
import { ResultScreen, ResultSyncState } from './components/ResultScreen';
import { SettingsModal } from './components/SettingsModal';
import { SetupScreen } from './components/SetupScreen';
import { SplashScreen } from './components/SplashScreen';
import {
  DEFAULT_BRANDING,
  DEFAULT_EVENTS,
  DEFAULT_MAPS,
  DEFAULT_PLAYERS,
} from './constants/gameConfig';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  flushPendingMatchQueue,
  loadEventsWithOfflineFallback,
  loadMapsWithOfflineFallback,
  loadQuestionsWithOfflineFallback,
  saveAndSyncMatchResult,
} from './services/syncService';
import {
  ActiveQuestion,
  AudioPreferences,
  EventBranding,
  EventRecord,
  MapId,
  MatchSettings,
  MatchSubmissionPayload,
  PlayerState,
  QuestionRecord,
  RacingMap,
} from './types/game';
import { getTrackLength, prepareQuestionDeckFromBank } from './utils/questions';
import {
  getLobbyTrackForMap,
  getRaceTrackForMap,
  soundEngine,
} from './utils/sound';

const BRANDING_STORAGE_KEY = 'ebr_event_branding_v2';

type AppScreen =
  | 'SPLASH'
  | 'MENU'
  | 'SETUP'
  | 'PLAYING'
  | 'RESULT'
  | 'ADMIN'
  | 'LEADERBOARD'
  | 'HOW_TO_PLAY';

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
  const [screen, setScreen] = useState<AppScreen>('SPLASH');
  const [adminReturnScreen, setAdminReturnScreen] = useState<'MENU' | 'SETUP'>('MENU');
  const [matchKey, setMatchKey] = useState<number>(1);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() =>
    soundEngine.isAudioUnlocked()
  );
  const [audioPrefs, setAudioPrefs] = useState<AudioPreferences>(() =>
    soundEngine.getPreferences()
  );
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const [branding, setBranding] = useState<EventBranding>(() => loadStoredBranding());
  const [previewThemeOverride, setPreviewThemeOverride] = useState<MapId | null>(null);

  const [questionsBank, setQuestionsBank] = useState<QuestionRecord[]>([]);
  const [maps, setMaps] = useState<RacingMap[]>(DEFAULT_MAPS);
  const [events, setEvents] = useState<EventRecord[]>(DEFAULT_EVENTS);
  const [lastSyncStatus, setLastSyncStatus] = useState<ResultSyncState>('synced');
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [lastSubmission, setLastSubmission] = useState<MatchSubmissionPayload | null>(null);

  const [settings, setSettings] = useState<MatchSettings>(() => ({
    playerCount: 2,
    difficulty: 'easy',
    questionCount: 10,
    mapId: loadStoredBranding().defaultTheme || 'classic',
    reverse3PlayerSeating: false,
    players: DEFAULT_PLAYERS,
  }));

  const [activeMatchId, setActiveMatchId] = useState<string>('');
  const [activeMatchStart, setActiveMatchStart] = useState<string>('');
  const [activeDeck, setActiveDeck] = useState<ActiveQuestion[]>([]);
  const [initialRacePlayers, setInitialRacePlayers] = useState<PlayerState[]>([]);
  const [finalRacePlayers, setFinalRacePlayers] = useState<PlayerState[]>([]);

  const refreshAllData = useCallback(async () => {
    const [loadedQ, loadedM, loadedE] = await Promise.all([
      loadQuestionsWithOfflineFallback(),
      loadMapsWithOfflineFallback(true),
      loadEventsWithOfflineFallback(),
    ]);
    setQuestionsBank(loadedQ);
    setMaps(loadedM);
    setEvents(loadedE);
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  useEffect(() => {
    return soundEngine.subscribe(setAudioPrefs);
  }, []);

  // Auto-flush IndexedDB offline queue on app open, reconnect, tab focus, and retry tick
  const runBackgroundSync = useCallback(async () => {
    if (!navigator.onLine) return;
    const res = await flushPendingMatchQueue();
    if (res.syncedCount > 0 && lastSubmission && res.syncedMatchIds.includes(lastSubmission.id)) {
      setLastSyncStatus('synced');
      setLastSyncError(null);
    }
  }, [lastSubmission]);

  useEffect(() => {
    if (isOnline) {
      runBackgroundSync();
    }
  }, [isOnline, runBackgroundSync]);

  useEffect(() => {
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        runBackgroundSync();
      }
    };
    window.addEventListener('focus', runBackgroundSync);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const interval = window.setInterval(runBackgroundSync, 30_000);
    return () => {
      window.removeEventListener('focus', runBackgroundSync);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.clearInterval(interval);
    };
  }, [runBackgroundSync]);

  useEffect(() => {
    try {
      localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(branding));
    } catch {
      // Ignore quota errors
    }
  }, [branding]);

  const activeMenuTheme: MapId | string =
    previewThemeOverride || branding.defaultTheme || 'classic';

  // Persistent Global Background Music Manager with crossfades across screens & maps
  useEffect(() => {
    if (!audioUnlocked) return;
    if (screen === 'PLAYING') {
      soundEngine.playMusic(getRaceTrackForMap(settings.mapId));
    } else if (screen === 'RESULT') {
      soundEngine.playMusic('victory');
    } else if (screen === 'SETUP') {
      soundEngine.playMusic(getLobbyTrackForMap(settings.mapId));
    } else if (
      screen === 'MENU' ||
      screen === 'HOW_TO_PLAY' ||
      screen === 'LEADERBOARD' ||
      screen === 'ADMIN'
    ) {
      soundEngine.playMusic(getLobbyTrackForMap(activeMenuTheme));
    }
  }, [audioUnlocked, screen, settings.mapId, activeMenuTheme]);

  const handleTapToPlay = () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    soundEngine.playTapConfirm();
    soundEngine.playMusic(getLobbyTrackForMap(activeMenuTheme));
    setScreen('MENU');
  };

  const handleToggleMuteAll = () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    soundEngine.setMuted(!soundEngine.isMuted());
  };

  const handleToggleMusic = () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    soundEngine.setMusicEnabled(!audioPrefs.musicEnabled);
  };

  const handleToggleSfx = () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    soundEngine.setSfxEnabled(!audioPrefs.sfxEnabled);
  };

  const handleSelectEvent = (ev: EventRecord) => {
    setBranding((prev) => ({
      ...prev,
      eventId: ev.id,
      eventName: ev.name,
      centerName: ev.center_name,
    }));
  };

  const handleUpdateBranding = (next: EventBranding) => {
    setBranding(next);
    if (next.defaultTheme && next.defaultTheme !== branding.defaultTheme) {
      setPreviewThemeOverride(null);
      setSettings((prev) => ({ ...prev, mapId: next.defaultTheme! }));
    }
  };

  const handlePreviewTheme = (mapId: MapId) => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    setPreviewThemeOverride(mapId);
    setSettings((prev) => ({ ...prev, mapId }));
  };

  const launchNewRace = async () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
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
    setLastSubmission(submission);
    setLastSyncStatus('syncing');
    setLastSyncError(null);
    setScreen('RESULT');

    const result = await saveAndSyncMatchResult(submission);
    setLastSyncStatus(result.status);
    setLastSyncError(result.errorMessage);
  };

  const handleRetryLastSync = async () => {
    if (!lastSubmission) return;
    setLastSyncStatus('syncing');
    setLastSyncError(null);
    const result = await saveAndSyncMatchResult(lastSubmission);
    setLastSyncStatus(result.status);
    setLastSyncError(result.errorMessage);
  };

  const handleExitToSetup = () => {
    setActiveDeck([]);
    setInitialRacePlayers([]);
    setFinalRacePlayers([]);
    setScreen('SETUP');
  };

  const handleExitToMenu = () => {
    setActiveDeck([]);
    setInitialRacePlayers([]);
    setFinalRacePlayers([]);
    setScreen('MENU');
  };

  const selectedMap =
    maps.find((m) => m.id === settings.mapId && m.is_active) ||
    maps.find((m) => m.is_active) ||
    DEFAULT_MAPS[0];

  const trackLength = getTrackLength(settings.questionCount);
  const isArenaMuted = !audioPrefs.musicEnabled && !audioPrefs.sfxEnabled;

  return (
    <>
      {screen === 'SPLASH' && (
        <SplashScreen
          branding={branding}
          themeId={activeMenuTheme}
          onTapToPlay={handleTapToPlay}
        />
      )}

      {screen === 'MENU' && (
        <MainMenu
          branding={branding}
          themeId={activeMenuTheme}
          maps={maps}
          audioPrefs={audioPrefs}
          isSettingsOpen={showSettings}
          onPlayGame={() => setScreen('SETUP')}
          onOpenLeaderboard={() => setScreen('LEADERBOARD')}
          onOpenHowToPlay={() => setScreen('HOW_TO_PLAY')}
          onOpenSettings={() => setShowSettings(true)}
          onOpenAdmin={() => {
            setAdminReturnScreen('MENU');
            setScreen('ADMIN');
          }}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {screen === 'SETUP' && (
        <SetupScreen
          settings={settings}
          branding={branding}
          maps={maps}
          events={events}
          audioPrefs={audioPrefs}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onUpdateSettings={setSettings}
          onSelectEvent={handleSelectEvent}
          onBackToMenu={handleExitToMenu}
          onOpenAdmin={() => {
            setAdminReturnScreen('SETUP');
            setScreen('ADMIN');
          }}
          onStartRace={launchNewRace}
        />
      )}

      {screen === 'LEADERBOARD' && (
        <LeaderboardScreen
          themeId={activeMenuTheme}
          branding={branding}
          maps={maps}
          onBack={() => setScreen('MENU')}
          onPlayNow={() => setScreen('SETUP')}
        />
      )}

      {screen === 'HOW_TO_PLAY' && (
        <HowToPlayScreen
          themeId={activeMenuTheme}
          onBack={() => setScreen('MENU')}
          onPlayNow={() => setScreen('SETUP')}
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
          muted={isArenaMuted}
          onToggleMute={handleToggleMuteAll}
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
          syncError={lastSyncError}
          onRetrySync={handleRetryLastSync}
          onPlayAgain={launchNewRace}
          onNewMatch={handleExitToSetup}
          onHome={handleExitToMenu}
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
          onUpdateBranding={handleUpdateBranding}
          onClose={() => setScreen(adminReturnScreen)}
        />
      )}

      {showSettings && (
        <SettingsModal
          audioPrefs={audioPrefs}
          activeThemeId={activeMenuTheme}
          maps={maps}
          onChangeMusicEnabled={(enabled) => {
            soundEngine.unlock();
            setAudioUnlocked(true);
            soundEngine.setMusicEnabled(enabled);
          }}
          onChangeSfxEnabled={(enabled) => {
            soundEngine.unlock();
            setAudioUnlocked(true);
            soundEngine.setSfxEnabled(enabled);
          }}
          onChangeMusicVolume={(vol) => {
            soundEngine.unlock();
            setAudioUnlocked(true);
            soundEngine.setMusicVolume(vol);
          }}
          onPreviewTheme={handlePreviewTheme}
          onClose={() => setShowSettings(false)}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
