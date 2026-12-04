export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuestionCount = 10 | 15 | 20;

export type CarStyleId = 'kart' | 'formula' | 'monster' | 'rocket' | 'dino' | 'cyber';

export type MapId = 'classic' | 'christmas' | 'halloween' | 'jungle' | 'space' | 'ocean';

export type SeatingSide = 'top' | 'bottom';

export type CorrectOptionLetter = 'A' | 'B' | 'C' | 'D';

export interface PlayerColorOption {
  id: string;
  name: string;
  hex: string;
  darkHex: string;
  lightHex: string;
}

export interface PlayerConfig {
  id: number;
  uuid: string;
  nickname: string;
  carStyle: CarStyleId;
  colorId: string;
  seatingSide: SeatingSide;
}

export interface PlayerState extends PlayerConfig {
  position: number;
  score: number;
  correctCount: number;
  incorrectCount: number;
  attemptCount: number;
  streak: number;
  nitroTriggeredCount: number;
  lastMovedAt: number;
  justNitros: boolean;
}

export interface QuestionRecord {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: CorrectOptionLetter;
  explanation: string;
  difficulty: Difficulty;
  category: string;
  image_url?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface ActiveQuestion {
  id: string;
  question_text: string;
  difficulty: Difficulty;
  category: string;
  explanation: string;
  image_url?: string | null;
  shuffledOptions: [string, string, string, string];
  correctIndex: number;
  correctText: string;
}

export interface RacingMap {
  id: MapId | string;
  name: string;
  description: string;
  preview_image: string;
  theme_config: {
    accent: string;
    trackBg: string;
    trackBorder: string;
    curbA: string;
    curbB: string;
    arenaBg: string;
    laneBg: string;
    isDark: boolean;
    decorType: MapId;
  };
  is_active: boolean;
}

export interface EventRecord {
  id: string;
  name: string;
  center_name: string;
  created_at: string;
}

export type GamePhase =
  | 'SETUP'
  | 'COUNTDOWN'
  | 'READING'
  | 'BUZZER_OPEN'
  | 'ANSWERING'
  | 'FEEDBACK'
  | 'NEXT_QUESTION'
  | 'GAME_OVER';

export interface EventBranding {
  eventId: string;
  eventName: string;
  centerName: string;
  logoDataUrl: string | null;
  brandColor: string;
  defaultTheme?: MapId;
}

export interface AudioPreferences {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
}

export interface MatchSettings {
  playerCount: 2 | 3 | 4;
  difficulty: Difficulty;
  questionCount: QuestionCount;
  mapId: string;
  reverse3PlayerSeating: boolean;
  players: PlayerConfig[];
}

export interface FeedbackState {
  isCorrect: boolean;
  message: string;
  explanation: string;
  playerId: number | null;
  selectedOptionIndex: number | null;
  correctIndex: number;
  spacesGained: number;
  nitroActivated: boolean;
  timedOut: boolean;
}

export interface AnswerLogPayload {
  id: string;
  match_id: string;
  player_id: string;
  question_id: string;
  question_text?: string;
  player_nickname?: string;
  selected_answer: string;
  is_correct: boolean;
  buzzer_response_time: number;
  answer_response_time: number;
  created_at: string;
}

export interface MatchPlayerPayload {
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
  is_winner?: boolean;
}

export type MatchSyncStatus = 'synced' | 'pending' | 'failed';

export interface MatchSubmissionPayload {
  id: string;
  event_id: string;
  event_name?: string;
  map_id: string;
  map_name?: string;
  difficulty: Difficulty;
  player_count: number;
  question_count: number;
  status: 'completed';
  started_at: string;
  completed_at: string;
  duration_seconds?: number;
  winner_player_id: string;
  players: MatchPlayerPayload[];
  answer_logs: AnswerLogPayload[];
  synced?: boolean;
  syncStatus?: MatchSyncStatus;
  lastSyncError?: string | null;
}
