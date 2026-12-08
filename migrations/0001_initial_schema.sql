-- ILA English Buzzer Racing — Cloudflare D1 (SQLite) Schema Migration
-- Run via: npx wrangler d1 execute ila-buzzer-racing-db --remote --file=./migrations/0001_initial_schema.sql

PRAGMA foreign_keys = ON;

-- 1. EVENTS TABLE
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  center_name TEXT NOT NULL DEFAULT 'ILA English Buzzer Racing',
  created_at TEXT NOT NULL
);

-- 2. QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  category TEXT NOT NULL DEFAULT 'Vocabulary',
  image_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 3. MAPS TABLE
CREATE TABLE IF NOT EXISTS maps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  preview_image TEXT NOT NULL DEFAULT '',
  theme_config TEXT NOT NULL DEFAULT '{}',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

-- 4. MATCHES TABLE
CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY,
  event_id TEXT REFERENCES events(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL DEFAULT '',
  map_id TEXT REFERENCES maps(id) ON DELETE SET NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  player_count INTEGER NOT NULL CHECK (player_count BETWEEN 2 AND 4),
  question_count INTEGER NOT NULL CHECK (question_count > 0),
  status TEXT NOT NULL DEFAULT 'completed',
  started_at TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  winner_player_id TEXT
);

-- 5. MATCH PLAYERS TABLE
CREATE TABLE IF NOT EXISTS match_players (
  id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  player_color TEXT NOT NULL,
  car_type TEXT NOT NULL,
  final_score INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  incorrect_answers INTEGER NOT NULL DEFAULT 0,
  final_distance INTEGER NOT NULL DEFAULT 0,
  ranking INTEGER NOT NULL,
  is_winner INTEGER NOT NULL DEFAULT 0 CHECK (is_winner IN (0, 1))
);

-- 6. ANSWER LOGS TABLE
CREATE TABLE IF NOT EXISTS answer_logs (
  id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES match_players(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES questions(id) ON DELETE SET NULL,
  selected_answer TEXT NOT NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
  buzzer_response_time INTEGER NOT NULL DEFAULT 0,
  answer_response_time INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- 7. ADMIN CONFIGURATION & SIGNING SECRET STORE
-- id = 1: PBKDF2 admin password hash
-- id = 2: auto-generated server HMAC signing secret fallback if ADMIN_SESSION_SECRET env is unset
CREATE TABLE IF NOT EXISTS admin_config (
  id INTEGER PRIMARY KEY CHECK (id IN (1, 2)),
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- INDEXES FOR FAST QUERIES & LEADERBOARDS
CREATE INDEX IF NOT EXISTS idx_questions_diff_active ON questions(difficulty, is_active);
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_matches_event_id ON matches(event_id);
CREATE INDEX IF NOT EXISTS idx_matches_map_id ON matches(map_id);
CREATE INDEX IF NOT EXISTS idx_matches_completed_at ON matches(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_difficulty ON matches(difficulty);
CREATE INDEX IF NOT EXISTS idx_match_players_match_id ON match_players(match_id);
CREATE INDEX IF NOT EXISTS idx_match_players_nickname ON match_players(nickname COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_match_players_score ON match_players(final_score DESC, final_distance DESC);
CREATE INDEX IF NOT EXISTS idx_answer_logs_match_id ON answer_logs(match_id);
CREATE INDEX IF NOT EXISTS idx_answer_logs_player_id ON answer_logs(player_id);
