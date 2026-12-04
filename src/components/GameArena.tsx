import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  Home,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ANSWER_DURATION_SEC,
  FEEDBACK_DURATION_MS,
  PLAYER_COLORS,
  QUESTION_DURATION_SEC,
  READING_DURATION_MS,
} from '../constants/gameConfig';
import {
  ActiveQuestion,
  AnswerLogPayload,
  Difficulty,
  EventBranding,
  FeedbackState,
  GamePhase,
  MatchSubmissionPayload,
  PlayerState,
  QuestionRecord,
  RacingMap,
  SeatingSide,
} from '../types/game';
import {
  getEncouragingFeedback,
  getPositiveFeedback,
  getSuddenDeathQuestionFromBank,
} from '../utils/questions';
import { soundEngine } from '../utils/sound';
import { ConfettiCanvas } from './ConfettiCanvas';
import { QuestionIllustration } from './QuestionIllustration';
import { RaceTrack } from './RaceTrack';

interface GameArenaProps {
  matchId: string;
  startedAt: string;
  initialPlayers: PlayerState[];
  deck: ActiveQuestion[];
  questionBank: QuestionRecord[];
  difficulty: Difficulty;
  racingMap: RacingMap;
  trackLength: number;
  branding: EventBranding;
  muted: boolean;
  onToggleMute: () => void;
  onRestartMatch: () => void;
  onExitToSetup: () => void;
  onFinishRace: (finalPlayers: PlayerState[], submission: MatchSubmissionPayload) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

interface TabletopSideZoneProps {
  side: SeatingSide;
  rotated: boolean;
  players: PlayerState[];
  phase: GamePhase;
  currentQuestion: ActiveQuestion;
  activePlayer: PlayerState | null;
  eligiblePlayerIds: number[];
  lockedBuzzers: number[];
  feedback: FeedbackState | null;
  reopenNotice: string | null;
  readingMsLeft: number;
  questionMsLeft: number;
  answerMsLeft: number;
  isPaused: boolean;
  onBuzz: (playerId: number) => void;
  onSelectOption: (optionIndex: number) => void;
}

const TabletopSideZone: React.FC<TabletopSideZoneProps> = ({
  side,
  rotated,
  players,
  phase,
  currentQuestion,
  activePlayer,
  eligiblePlayerIds,
  lockedBuzzers,
  feedback,
  reopenNotice,
  readingMsLeft,
  questionMsLeft,
  answerMsLeft,
  isPaused,
  onBuzz,
  onSelectOption,
}) => {
  const sidePlayers = players.filter((p) => p.seatingSide === side);
  const isThisSideTurn =
    phase === 'ANSWERING' && activePlayer !== null && activePlayer.seatingSide === side;
  const activeColor = activePlayer
    ? PLAYER_COLORS.find((c) => c.id === activePlayer.colorId) || PLAYER_COLORS[0]
    : null;

  const timerDisplay =
    phase === 'READING'
      ? `${(readingMsLeft / 1000).toFixed(1)}s`
      : phase === 'ANSWERING'
      ? `${(answerMsLeft / 1000).toFixed(1)}s`
      : `${Math.ceil(questionMsLeft / 1000)}s`;

  return (
    <div
      className={`relative z-10 h-[30%] min-h-0 overflow-hidden flex flex-col justify-between gap-1.5 [@media(max-height:760px)]:gap-1 px-2.5 md:px-4 py-1.5 [@media(max-height:760px)]:py-1 ${
        rotated ? 'rotate-180' : ''
      }`}
    >
      {/* Synchronized Question + 4 Answer Options Panel (Closer to Center Track) */}
      <div
        className="flex-1 min-h-0 overflow-hidden bg-white rounded-2xl shadow-md border-2 p-2 md:p-2.5 [@media(max-height:760px)]:p-1.5 flex flex-col justify-between gap-1 transition-colors"
        style={{
          borderColor: activeColor ? activeColor.hex : 'rgba(15,23,42,0.16)',
        }}
      >
        {/* Compact Status + Timer Header */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5 truncate">
            <span>{currentQuestion.category}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{currentQuestion.difficulty}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {phase === 'READING' && (
              <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-900 text-[10px] sm:text-[11px] font-extrabold">
                Read carefully...
              </span>
            )}
            {phase === 'BUZZER_OPEN' && (
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-extrabold ${
                  reopenNotice
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                {reopenNotice || 'BUZZERS OPEN!'}
              </span>
            )}
            {phase === 'ANSWERING' && activePlayer && activeColor && (
              <span
                className="px-2 py-0.5 rounded-lg text-white text-[10px] sm:text-[11px] font-black shadow-xs"
                style={{ backgroundColor: activeColor.hex }}
              >
                {activePlayer.nickname} {isThisSideTurn ? '— Answer Now!' : 'is answering...'}
              </span>
            )}
            {phase === 'FEEDBACK' && feedback && (
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-black inline-flex items-center gap-1 ${
                  feedback.isCorrect
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-400 text-slate-950'
                }`}
              >
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {feedback.message}
                {feedback.nitroActivated && ' · NITRO +1!'}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] sm:text-[11px] font-black tabular-nums flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timerDisplay}
            </span>
          </div>
        </div>

        {/* Question Text & Optional Illustration */}
        <div className="flex items-center justify-between gap-2 min-h-0 flex-1 overflow-hidden px-0.5">
          <div className="flex-1 min-w-0">
            <h2 className="tabletop-question-title text-sm sm:text-base md:text-[17px] font-black text-slate-900 leading-snug line-clamp-2">
              {currentQuestion.question_text}
            </h2>
            {phase === 'FEEDBACK' && feedback && (
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5 line-clamp-1">
                {feedback.explanation}
              </p>
            )}
          </div>
          {currentQuestion.image_url && (
            <QuestionIllustration
              imageKey={currentQuestion.image_url}
              className="w-10 h-10 md:w-14 md:h-14 [@media(max-height:760px)]:w-8 [@media(max-height:760px)]:h-8 shrink-0"
            />
          )}
        </div>

        {/* 4 Answer Buttons (Enabled ONLY on winning player's side) */}
        <div className="tabletop-options-grid grid grid-cols-2 gap-1.5 [@media(max-height:760px)]:gap-1 shrink-0">
          {currentQuestion.shuffledOptions.map((optionText, idx) => {
            const isFeedback = phase === 'FEEDBACK';
            const isCorrectOpt = idx === currentQuestion.correctIndex;
            const isPickedWrong =
              isFeedback &&
              feedback &&
              !feedback.isCorrect &&
              feedback.selectedOptionIndex === idx;

            let btnStyle =
              'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-75';

            if (isThisSideTurn) {
              btnStyle =
                'bg-white border-slate-300 text-slate-900 hover:bg-blue-50 hover:border-blue-500 active:scale-[0.98] shadow-xs cursor-pointer';
            } else if (isFeedback) {
              if (isCorrectOpt) {
                btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-sm';
              } else if (isPickedWrong) {
                btnStyle = 'bg-rose-500 border-rose-700 text-white';
              } else {
                btnStyle = 'bg-slate-100 border-slate-200 text-slate-400 opacity-55';
              }
            }

            return (
              <button
                key={`${side}-${currentQuestion.id}-${idx}`}
                type="button"
                disabled={!isThisSideTurn}
                onPointerDown={(e) => {
                  if (isThisSideTurn) {
                    e.preventDefault();
                    onSelectOption(idx);
                  }
                }}
                className={`tabletop-answer-btn min-h-9 md:min-h-11 px-2.5 py-1 [@media(max-height:760px)]:px-2 rounded-xl border-2 flex items-center gap-1.5 text-left transition ${btnStyle}`}
              >
                <span
                  className={`w-6 h-6 [@media(max-height:760px)]:w-5 [@media(max-height:760px)]:h-5 rounded-lg font-black text-xs [@media(max-height:760px)]:text-[11px] flex items-center justify-center shrink-0 ${
                    isFeedback && isCorrectOpt
                      ? 'bg-white text-emerald-700'
                      : isThisSideTurn
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {OPTION_LABELS[idx]}
                </span>
                <span className="text-xs sm:text-sm [@media(max-height:760px)]:text-[11px] font-extrabold leading-tight line-clamp-1">
                  {optionText}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side Buzzer Buttons (Closest to Players' Hands at Outer Table Edge) */}
      <div
        className={`grid gap-2 [@media(max-height:760px)]:gap-1.5 shrink-0 ${
          sidePlayers.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        }`}
      >
        {sidePlayers.map((player) => {
          const color =
            PLAYER_COLORS.find((c) => c.id === player.colorId) || PLAYER_COLORS[0];
          const isEligible = eligiblePlayerIds.includes(player.id);
          const hasFailed = lockedBuzzers.includes(player.id);
          const isWinner = activePlayer?.id === player.id;
          const canBuzz =
            phase === 'BUZZER_OPEN' && isEligible && !hasFailed && !isPaused;

          let label = 'WAIT';
          if (phase === 'READING' || phase === 'COUNTDOWN') label = 'GET READY';
          else if (!isEligible) label = 'SPECTATING';
          else if (isWinner) label = 'YOUR TURN!';
          else if (hasFailed) label = 'LOCKED OUT';
          else if (phase === 'BUZZER_OPEN') label = 'TAP BUZZER!';
          else if (phase === 'ANSWERING') label = 'LOCKED';

          return (
            <button
              key={player.id}
              type="button"
              disabled={!canBuzz}
              onPointerDown={(e) => {
                if (canBuzz) {
                  e.preventDefault();
                  onBuzz(player.id);
                }
              }}
              style={{
                backgroundColor:
                  canBuzz || isWinner
                    ? color.hex
                    : hasFailed || !isEligible
                    ? '#CBD5E1'
                    : color.hex,
                borderBottomColor:
                  canBuzz || isWinner ? color.darkHex : '#94A3B8',
                opacity: canBuzz || isWinner ? 1 : hasFailed || !isEligible ? 0.55 : 0.68,
              }}
              className={`tabletop-buzzer-btn h-12 md:h-14 rounded-2xl border-b-[4px] [@media(max-height:760px)]:border-b-[3px] px-3.5 flex items-center justify-between gap-2 text-white shadow-md transition-transform select-none ${
                canBuzz
                  ? 'active:translate-y-1 active:border-b-2 cursor-pointer ring-3 ring-white/75'
                  : isWinner
                  ? 'ring-4 ring-amber-300 scale-[1.01]'
                  : 'cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Zap className={`w-4 h-4 md:w-5 md:h-5 shrink-0 ${canBuzz ? 'animate-pulse' : ''}`} />
                <span className="text-sm md:text-base [@media(max-height:760px)]:text-xs font-black truncate">
                  {player.nickname}
                </span>
              </div>

              <span className="px-2.5 py-0.5 rounded-lg bg-black/25 text-[11px] [@media(max-height:760px)]:text-[10px] font-black tracking-wide shrink-0">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const GameArena: React.FC<GameArenaProps> = ({
  matchId,
  startedAt,
  initialPlayers,
  deck,
  questionBank,
  difficulty,
  racingMap,
  trackLength,
  branding,
  muted,
  onToggleMute,
  onRestartMatch,
  onExitToSetup,
  onFinishRace,
}) => {
  const [players, setPlayers] = useState<PlayerState[]>(initialPlayers);
  const [phase, setPhase] = useState<GamePhase>('COUNTDOWN');
  const [countdownStep, setCountdownStep] = useState<number>(3);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<ActiveQuestion>(deck[0]);
  const [isSuddenDeath, setIsSuddenDeath] = useState<boolean>(false);
  const [suddenDeathRound, setSuddenDeathRound] = useState<number>(0);
  const [eligiblePlayerIds, setEligiblePlayerIds] = useState<number[]>(() =>
    initialPlayers.map((p) => p.id)
  );
  const [lockedBuzzers, setLockedBuzzers] = useState<number[]>([]);
  const [activePlayerId, setActivePlayerId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [reopenNotice, setReopenNotice] = useState<string | null>(null);

  const [readingMsLeft, setReadingMsLeft] = useState<number>(READING_DURATION_MS);
  const [questionMsLeft, setQuestionMsLeft] = useState<number>(QUESTION_DURATION_SEC * 1000);
  const [answerMsLeft, setAnswerMsLeft] = useState<number>(ANSWER_DURATION_SEC * 1000);

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [confirmAction, setConfirmAction] = useState<'restart' | 'exit' | null>(null);

  // Synchronous anti-race refs
  const phaseRef = useRef<GamePhase>('COUNTDOWN');
  const isPausedRef = useRef<boolean>(false);
  const playersRef = useRef<PlayerState[]>(initialPlayers);
  const lockedSetRef = useRef<Set<number>>(new Set());
  const eligibleIdsRef = useRef<number[]>(initialPlayers.map((p) => p.id));
  const activePlayerRef = useRef<number | null>(null);
  const answerSubmittedRef = useRef<boolean>(false);
  const usedQuestionIdsRef = useRef<Set<string>>(new Set(deck.map((q) => q.id)));
  const questionMsLeftRef = useRef<number>(QUESTION_DURATION_SEC * 1000);
  const isSuddenDeathRef = useRef<boolean>(false);
  const buzzerOpenedAtRef = useRef<number>(0);
  const buzzerPressedAtRef = useRef<number>(0);
  const answerLogsRef = useRef<AnswerLogPayload[]>([]);
  const matchFinalizedRef = useRef<boolean>(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  const setSyncedPhase = useCallback((next: GamePhase) => {
    phaseRef.current = next;
    setPhase(next);
    if (next === 'BUZZER_OPEN') {
      buzzerOpenedAtRef.current = performance.now();
    }
  }, []);

  const finalizeMatchAndExit = useCallback(
    (finalPlayers: PlayerState[]) => {
      if (matchFinalizedRef.current) return;
      matchFinalizedRef.current = true;

      soundEngine.playVictory();
      setSyncedPhase('GAME_OVER');

      const sorted = [...finalPlayers].sort((a, b) => {
        if (b.position !== a.position) return b.position - a.position;
        if (b.score !== a.score) return b.score - a.score;
        return b.correctCount - a.correctCount;
      });

      const winner = sorted[0];
      const completedAt = new Date().toISOString();
      const startMs = Date.parse(startedAt);
      const endMs = Date.parse(completedAt);
      const durationSeconds =
        Number.isFinite(startMs) && Number.isFinite(endMs)
          ? Math.max(0, Math.round((endMs - startMs) / 1000))
          : 0;

      const submission: MatchSubmissionPayload = {
        id: matchId,
        event_id: branding.eventId,
        event_name: branding.eventName,
        map_id: racingMap.id,
        map_name: racingMap.name,
        difficulty,
        player_count: finalPlayers.length,
        question_count: deck.length,
        status: 'completed',
        started_at: startedAt,
        completed_at: completedAt,
        duration_seconds: durationSeconds,
        winner_player_id: winner.uuid,
        players: sorted.map((p, idx) => ({
          id: p.uuid,
          match_id: matchId,
          nickname: p.nickname,
          player_color: p.colorId,
          car_type: p.carStyle,
          final_score: p.score,
          correct_answers: p.correctCount,
          incorrect_answers: p.incorrectCount,
          final_distance: p.position,
          ranking: idx + 1,
          is_winner: p.uuid === winner.uuid,
        })),
        answer_logs: answerLogsRef.current,
      };

      onFinishRace(finalPlayers, submission);
    },
    [
      branding.eventId,
      branding.eventName,
      deck.length,
      difficulty,
      matchId,
      onFinishRace,
      racingMap.id,
      racingMap.name,
      setSyncedPhase,
      startedAt,
    ]
  );

  const goToNextStep = useCallback(() => {
    const currentPlayers = playersRef.current;
    const someoneFinished = currentPlayers.some((p) => p.position >= trackLength);

    if (someoneFinished) {
      finalizeMatchAndExit(currentPlayers);
      return;
    }

    if (isSuddenDeathRef.current) {
      const maxPos = Math.max(...currentPlayers.map((p) => p.position));
      const leaders = currentPlayers.filter((p) => p.position === maxPos);
      if (leaders.length === 1) {
        finalizeMatchAndExit(currentPlayers);
        return;
      }
      const sdQ = getSuddenDeathQuestionFromBank(
        questionBank,
        difficulty,
        usedQuestionIdsRef.current
      );
      usedQuestionIdsRef.current.add(sdQ.id);
      const leaderIds = leaders.map((l) => l.id);
      eligibleIdsRef.current = leaderIds;
      setEligiblePlayerIds(leaderIds);
      lockedSetRef.current = new Set();
      setLockedBuzzers([]);
      activePlayerRef.current = null;
      setActivePlayerId(null);
      answerSubmittedRef.current = false;
      setFeedback(null);
      setReopenNotice(null);
      setCurrentQuestion(sdQ);
      setSuddenDeathRound((r) => r + 1);
      setReadingMsLeft(READING_DURATION_MS);
      setQuestionMsLeft(QUESTION_DURATION_SEC * 1000);
      questionMsLeftRef.current = QUESTION_DURATION_SEC * 1000;
      setSyncedPhase('READING');
      return;
    }

    const nextIdx = questionIndex + 1;
    if (nextIdx < deck.length) {
      const nextQ = deck[nextIdx];
      const allIds = currentPlayers.map((p) => p.id);
      eligibleIdsRef.current = allIds;
      setEligiblePlayerIds(allIds);
      lockedSetRef.current = new Set();
      setLockedBuzzers([]);
      activePlayerRef.current = null;
      setActivePlayerId(null);
      answerSubmittedRef.current = false;
      setFeedback(null);
      setReopenNotice(null);
      setQuestionIndex(nextIdx);
      setCurrentQuestion(nextQ);
      setReadingMsLeft(READING_DURATION_MS);
      setQuestionMsLeft(QUESTION_DURATION_SEC * 1000);
      questionMsLeftRef.current = QUESTION_DURATION_SEC * 1000;
      setSyncedPhase('READING');
      return;
    }

    const maxPos = Math.max(...currentPlayers.map((p) => p.position));
    const leaders = currentPlayers.filter((p) => p.position === maxPos);
    if (leaders.length === 1) {
      finalizeMatchAndExit(currentPlayers);
      return;
    }

    // Sudden Death Tiebreaker
    isSuddenDeathRef.current = true;
    setIsSuddenDeath(true);
    setSuddenDeathRound(1);
    const sdQ = getSuddenDeathQuestionFromBank(
      questionBank,
      difficulty,
      usedQuestionIdsRef.current
    );
    usedQuestionIdsRef.current.add(sdQ.id);
    const leaderIds = leaders.map((l) => l.id);
    eligibleIdsRef.current = leaderIds;
    setEligiblePlayerIds(leaderIds);
    lockedSetRef.current = new Set();
    setLockedBuzzers([]);
    activePlayerRef.current = null;
    setActivePlayerId(null);
    answerSubmittedRef.current = false;
    setFeedback(null);
    setReopenNotice(null);
    setCurrentQuestion(sdQ);
    setReadingMsLeft(READING_DURATION_MS);
    setQuestionMsLeft(QUESTION_DURATION_SEC * 1000);
    questionMsLeftRef.current = QUESTION_DURATION_SEC * 1000;
    setSyncedPhase('READING');
  }, [
    deck,
    difficulty,
    finalizeMatchAndExit,
    questionBank,
    questionIndex,
    setSyncedPhase,
    trackLength,
  ]);

  const handlePlayerMiss = useCallback(
    (timedOut: boolean, selectedIdx: number | null) => {
      const pid = activePlayerRef.current;
      if (pid === null) return;

      soundEngine.playIncorrect();
      const encouraging = getEncouragingFeedback();
      const playerObj = playersRef.current.find((p) => p.id === pid);

      if (playerObj) {
        const answerDuration = Math.max(
          0,
          Math.round(performance.now() - buzzerPressedAtRef.current)
        );
        const buzzerDuration = Math.max(
          0,
          Math.round(buzzerPressedAtRef.current - buzzerOpenedAtRef.current)
        );
        answerLogsRef.current.push({
          id: crypto.randomUUID(),
          match_id: matchId,
          player_id: playerObj.uuid,
          question_id: currentQuestion.id,
          question_text: currentQuestion.question_text,
          player_nickname: playerObj.nickname,
          selected_answer:
            selectedIdx !== null
              ? currentQuestion.shuffledOptions[selectedIdx]
              : 'TIMEOUT',
          is_correct: false,
          buzzer_response_time: buzzerDuration,
          answer_response_time: timedOut ? ANSWER_DURATION_SEC * 1000 : answerDuration,
          created_at: new Date().toISOString(),
        });
      }

      const nextPlayers = playersRef.current.map((p) =>
        p.id === pid
          ? {
              ...p,
              streak: 0,
              incorrectCount: p.incorrectCount + 1,
              attemptCount: p.attemptCount + 1,
            }
          : p
      );
      playersRef.current = nextPlayers;
      setPlayers(nextPlayers);

      lockedSetRef.current.add(pid);
      setLockedBuzzers(Array.from(lockedSetRef.current));
      activePlayerRef.current = null;
      setActivePlayerId(null);

      const remainingEligible = eligibleIdsRef.current.filter(
        (id) => !lockedSetRef.current.has(id)
      );

      if (remainingEligible.length > 0 && questionMsLeftRef.current > 0) {
        const pName = playerObj?.nickname.trim() || `Player ${pid}`;
        setReopenNotice(`${encouraging} ${pName} missed — Buzzers reopened!`);
        answerSubmittedRef.current = false;
        setSyncedPhase('BUZZER_OPEN');
      } else {
        setReopenNotice(null);
        setFeedback({
          isCorrect: false,
          message: timedOut ? `Time's up! ${encouraging}` : encouraging,
          explanation: currentQuestion.explanation,
          playerId: pid,
          selectedOptionIndex: selectedIdx,
          correctIndex: currentQuestion.correctIndex,
          spacesGained: 0,
          nitroActivated: false,
          timedOut,
        });
        setSyncedPhase('FEEDBACK');
      }
    },
    [currentQuestion, matchId, setSyncedPhase]
  );

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (isPausedRef.current) return;
      if (phaseRef.current !== 'ANSWERING') return;
      if (answerSubmittedRef.current) return;

      const pid = activePlayerRef.current;
      if (pid === null) return;

      answerSubmittedRef.current = true;

      if (optionIndex === currentQuestion.correctIndex) {
        const prevPlayer = playersRef.current.find((p) => p.id === pid);
        const nextStreak = (prevPlayer?.streak || 0) + 1;
        const nitroActivated = nextStreak >= 2;
        const spacesGained = nitroActivated ? 3 : 2;
        const pointsEarned = nitroActivated ? 150 : 100;

        if (prevPlayer) {
          const answerDuration = Math.max(
            0,
            Math.round(performance.now() - buzzerPressedAtRef.current)
          );
          const buzzerDuration = Math.max(
            0,
            Math.round(buzzerPressedAtRef.current - buzzerOpenedAtRef.current)
          );
          answerLogsRef.current.push({
            id: crypto.randomUUID(),
            match_id: matchId,
            player_id: prevPlayer.uuid,
            question_id: currentQuestion.id,
            question_text: currentQuestion.question_text,
            player_nickname: prevPlayer.nickname,
            selected_answer: currentQuestion.shuffledOptions[optionIndex],
            is_correct: true,
            buzzer_response_time: buzzerDuration,
            answer_response_time: answerDuration,
            created_at: new Date().toISOString(),
          });
        }

        soundEngine.playCorrect();
        setTimeout(() => {
          if (nitroActivated) {
            soundEngine.playNitroBoost();
          } else {
            soundEngine.playCarAccelerate();
          }
        }, 160);

        const now = Date.now();
        const nextPlayers = playersRef.current.map((p) => {
          if (p.id !== pid) return p;
          return {
            ...p,
            position: Math.min(trackLength, p.position + spacesGained),
            score: p.score + pointsEarned,
            correctCount: p.correctCount + 1,
            attemptCount: p.attemptCount + 1,
            streak: nitroActivated ? 0 : nextStreak,
            nitroTriggeredCount: p.nitroTriggeredCount + (nitroActivated ? 1 : 0),
            lastMovedAt: now,
            justNitros: nitroActivated,
          };
        });
        playersRef.current = nextPlayers;
        setPlayers(nextPlayers);

        setReopenNotice(null);
        setFeedback({
          isCorrect: true,
          message: getPositiveFeedback(),
          explanation: currentQuestion.explanation,
          playerId: pid,
          selectedOptionIndex: optionIndex,
          correctIndex: currentQuestion.correctIndex,
          spacesGained,
          nitroActivated,
          timedOut: false,
        });
        setSyncedPhase('FEEDBACK');
      } else {
        handlePlayerMiss(false, optionIndex);
      }
    },
    [currentQuestion, handlePlayerMiss, matchId, setSyncedPhase, trackLength]
  );

  const handleBuzz = useCallback((playerId: number) => {
    if (isPausedRef.current) return;
    if (phaseRef.current !== 'BUZZER_OPEN') return;
    if (!eligibleIdsRef.current.includes(playerId)) return;
    if (lockedSetRef.current.has(playerId)) return;

    // Synchronous lock guarantees single buzzer winner
    phaseRef.current = 'ANSWERING';
    activePlayerRef.current = playerId;
    answerSubmittedRef.current = false;
    buzzerPressedAtRef.current = performance.now();

    const playerIdx = playersRef.current.findIndex((p) => p.id === playerId);
    soundEngine.playBuzzer(playerIdx >= 0 ? playerIdx : 0);

    setReopenNotice(null);
    setActivePlayerId(playerId);
    setAnswerMsLeft(ANSWER_DURATION_SEC * 1000);
    setPhase('ANSWERING');
  }, []);

  // COUNTDOWN ticker
  useEffect(() => {
    if (phase !== 'COUNTDOWN' || isPaused) return;
    soundEngine.playCountdownBeep(countdownStep === 0, racingMap.id);

    const timer = window.setTimeout(() => {
      if (countdownStep > 0) {
        setCountdownStep((s) => s - 1);
      } else {
        setReadingMsLeft(READING_DURATION_MS);
        setQuestionMsLeft(QUESTION_DURATION_SEC * 1000);
        questionMsLeftRef.current = QUESTION_DURATION_SEC * 1000;
        setSyncedPhase('READING');
      }
    }, countdownStep === 0 ? 600 : 750);

    return () => window.clearTimeout(timer);
  }, [phase, countdownStep, isPaused, racingMap.id, setSyncedPhase]);

  // READING ticker (2s)
  useEffect(() => {
    if (phase !== 'READING' || isPaused) return;

    const interval = window.setInterval(() => {
      setReadingMsLeft((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          window.clearInterval(interval);
          setSyncedPhase('BUZZER_OPEN');
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [phase, isPaused, setSyncedPhase]);

  // BUZZER_OPEN ticker (15s max)
  useEffect(() => {
    if (phase !== 'BUZZER_OPEN' || isPaused) return;

    const interval = window.setInterval(() => {
      setQuestionMsLeft((prev) => {
        const next = Math.max(0, prev - 100);
        questionMsLeftRef.current = next;
        if (next <= 0) {
          window.clearInterval(interval);
          setReopenNotice(null);
          setFeedback({
            isCorrect: false,
            message: `Time's up! ${getEncouragingFeedback()}`,
            explanation: currentQuestion.explanation,
            playerId: null,
            selectedOptionIndex: null,
            correctIndex: currentQuestion.correctIndex,
            spacesGained: 0,
            nitroActivated: false,
            timedOut: true,
          });
          setSyncedPhase('FEEDBACK');
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [phase, isPaused, currentQuestion, setSyncedPhase]);

  // ANSWERING ticker (5s)
  useEffect(() => {
    if (phase !== 'ANSWERING' || isPaused) return;

    const interval = window.setInterval(() => {
      setQuestionMsLeft((qPrev) => {
        const qNext = Math.max(0, qPrev - 100);
        questionMsLeftRef.current = qNext;
        return qNext;
      });
      setAnswerMsLeft((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          window.clearInterval(interval);
          if (!answerSubmittedRef.current) {
            answerSubmittedRef.current = true;
            handlePlayerMiss(true, null);
          }
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [phase, isPaused, handlePlayerMiss]);

  // FEEDBACK ticker
  useEffect(() => {
    if (phase !== 'FEEDBACK' || isPaused) return;

    const timer = window.setTimeout(() => {
      setSyncedPhase('NEXT_QUESTION');
      goToNextStep();
    }, FEEDBACK_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [phase, isPaused, goToNextStep, setSyncedPhase]);

  const activePlayer = players.find((p) => p.id === activePlayerId) || null;
  const winnerPlayer = players.find((p) => p.position >= trackLength) || null;

  const arenaShellBg =
    racingMap.id === 'christmas'
      ? 'bg-gradient-to-b from-sky-200 via-sky-50 to-sky-200'
      : racingMap.id === 'jungle'
      ? 'bg-gradient-to-b from-emerald-200 via-lime-50 to-emerald-200'
      : racingMap.id === 'ocean'
      ? 'bg-gradient-to-b from-cyan-200 via-sky-50 to-cyan-200'
      : racingMap.id === 'classic'
      ? 'bg-gradient-to-b from-sky-200 via-slate-100 to-emerald-100'
      : `bg-gradient-to-b ${racingMap.theme_config.arenaBg}`;

  return (
    <div
      className={`relative h-dvh w-screen overflow-hidden flex flex-col select-none touch-manipulation ${arenaShellBg}`}
    >
      {/* ZONE 1: TOP ZONE (30% — ROTATED 180 DEGREES FOR OPPOSITE TABLE SIDE) */}
      <TabletopSideZone
        side="top"
        rotated={true}
        players={players}
        phase={phase}
        currentQuestion={currentQuestion}
        activePlayer={activePlayer}
        eligiblePlayerIds={eligiblePlayerIds}
        lockedBuzzers={lockedBuzzers}
        feedback={feedback}
        reopenNotice={reopenNotice}
        readingMsLeft={readingMsLeft}
        questionMsLeft={questionMsLeft}
        answerMsLeft={answerMsLeft}
        isPaused={isPaused}
        onBuzz={handleBuzz}
        onSelectOption={handleSelectOption}
      />

      {/* ZONE 2: CENTRAL RACING ARENA (40% — SYMMETRICAL THEMED TRACK + STAFF HUD) */}
      <div className="relative z-10 h-[40%] min-h-0 px-2.5 md:px-4 py-0.5 flex flex-col gap-1">
        {/* Compact Staff Control Strip */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-0.5 rounded-lg bg-slate-900/90 text-white shadow-xs shrink-0">
          <div className="flex items-center gap-2 text-xs [@media(max-height:760px)]:text-[11px] font-black truncate">
            <span>{racingMap.name}</span>
            <span aria-hidden="true">·</span>
            {isSuddenDeath ? (
              <span className="text-rose-400 animate-pulse">
                SUDDEN DEATH #{suddenDeathRound}
              </span>
            ) : (
              <span className="tabular-nums text-amber-300">
                Q {questionIndex + 1}/{deck.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmAction(null);
                setIsPaused(true);
              }}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white text-slate-900 text-xs font-black hover:bg-slate-100 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause
            </button>
          </div>
        </div>

        {/* Shared Multi-Lane Symmetrical Racing Track */}
        <RaceTrack
          players={players}
          trackLength={trackLength}
          racingMap={racingMap}
          activePlayerId={activePlayerId}
          winnerId={winnerPlayer?.id ?? null}
        />
      </div>

      {/* ZONE 3: BOTTOM ZONE (30% — NORMAL ORIENTATION) */}
      <TabletopSideZone
        side="bottom"
        rotated={false}
        players={players}
        phase={phase}
        currentQuestion={currentQuestion}
        activePlayer={activePlayer}
        eligiblePlayerIds={eligiblePlayerIds}
        lockedBuzzers={lockedBuzzers}
        feedback={feedback}
        reopenNotice={reopenNotice}
        readingMsLeft={readingMsLeft}
        questionMsLeft={questionMsLeft}
        answerMsLeft={answerMsLeft}
        isPaused={isPaused}
        onBuzz={handleBuzz}
        onSelectOption={handleSelectOption}
      />

      {/* IN-ARENA FINISH-LINE CELEBRATION & CHRISTMAS CONFETTI */}
      {winnerPlayer && phase === 'FEEDBACK' && (
        <>
          <ConfettiCanvas mapId={racingMap.id} />
          <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center p-4">
            <div className="animate-finish-pop px-6 py-3 rounded-2xl bg-slate-950/90 border-2 border-amber-400 text-white shadow-2xl text-center">
              <div className="text-xs font-black uppercase tracking-widest text-amber-300">
                Finish Line Crossed!
              </div>
              <div className="text-2xl md:text-3xl font-black mt-0.5">
                {winnerPlayer.nickname} Wins!
              </div>
            </div>
          </div>
        </>
      )}

      {/* RACE START COUNTDOWN OVERLAY */}
      {phase === 'COUNTDOWN' && !isPaused && (
        <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-6">
          <div className="text-amber-300 text-lg font-black tracking-widest mb-2">
            {racingMap.name.toUpperCase()}
          </div>
          <div className="text-7xl md:text-9xl font-black text-white drop-shadow-2xl animate-bounce">
            {countdownStep === 0 ? 'GO!' : countdownStep}
          </div>
          <p className="text-white/80 text-sm font-bold mt-3">
            First to {trackLength} spaces wins!
          </p>
        </div>
      )}

      {/* STAFF PAUSE & CONFIRMATION OVERLAY */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 text-center">
            {confirmAction === null ? (
              <>
                <h2 className="text-2xl font-black text-slate-900">Race Paused</h2>
                <p className="text-sm text-slate-500 mt-1">
                  All timers are frozen. Resume or manage match below.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPaused(false)}
                    style={{ backgroundColor: branding.brandColor }}
                    className="w-full py-3.5 rounded-2xl text-white font-black text-base shadow-md hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    Resume Race
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction('restart')}
                    className="w-full py-3.5 rounded-2xl bg-slate-900 text-white font-black text-base hover:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                    Restart Match
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction('exit')}
                    className="w-full py-3.5 rounded-2xl border-2 border-slate-300 bg-white text-slate-800 font-black text-base hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Home className="w-5 h-5" />
                    Exit to Setup
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  {confirmAction === 'restart' ? 'Restart Match?' : 'Exit Current Race?'}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {confirmAction === 'restart'
                    ? 'All cars will reset to 0 and a fresh set of questions will start.'
                    : 'Current race progress will be cleared.'}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="py-3 rounded-2xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'restart') {
                        onRestartMatch();
                      } else {
                        onExitToSetup();
                      }
                    }}
                    className="py-3 rounded-2xl bg-rose-600 text-white font-black hover:bg-rose-700 cursor-pointer"
                  >
                    Confirm
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
