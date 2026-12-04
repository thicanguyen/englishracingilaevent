-- English Buzzer Racing — Supabase PostgreSQL Schema & Row Level Security
-- Run this script in Supabase SQL Editor (Project -> SQL Editor -> New Query)

create extension if not exists "pgcrypto";

-- 1. EVENTS TABLE
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  center_name text not null default 'English Buzzer Racing',
  created_at timestamptz not null default now()
);

-- 2. QUESTIONS TABLE
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option char(1) not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanation text not null default '',
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  category text not null default 'Vocabulary',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. MAPS TABLE
create table if not exists public.maps (
  id text primary key,
  name text not null,
  description text not null default '',
  preview_image text not null default '',
  theme_config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true
);

-- 4. MATCHES TABLE
create table if not exists public.matches (
  id uuid primary key,
  event_id uuid references public.events(id) on delete set null,
  event_name text not null default '',
  map_id text references public.maps(id) on delete set null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  player_count integer not null check (player_count between 2 and 4),
  question_count integer not null check (question_count > 0),
  status text not null default 'completed',
  started_at timestamptz not null default now(),
  completed_at timestamptz not null default now(),
  duration_seconds integer not null default 0,
  winner_player_id uuid
);

-- Safe migrations when re-running script on an existing database
alter table public.matches add column if not exists event_name text not null default '';
alter table public.matches add column if not exists duration_seconds integer not null default 0;
alter table public.matches drop constraint if exists matches_question_count_check;
alter table public.matches add constraint matches_question_count_check check (question_count > 0);

-- 5. MATCH PLAYERS TABLE
create table if not exists public.match_players (
  id uuid primary key,
  match_id uuid not null references public.matches(id) on delete cascade,
  nickname text not null,
  player_color text not null,
  car_type text not null,
  final_score integer not null default 0,
  correct_answers integer not null default 0,
  incorrect_answers integer not null default 0,
  final_distance integer not null default 0,
  ranking integer not null,
  is_winner boolean not null default false
);

alter table public.match_players add column if not exists is_winner boolean not null default false;

alter table public.matches
  drop constraint if exists matches_winner_player_fkey;
alter table public.matches
  add constraint matches_winner_player_fkey
  foreign key (winner_player_id) references public.match_players(id) on delete set null;

-- 6. ANSWER LOGS TABLE
create table if not exists public.answer_logs (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.match_players(id) on delete cascade,
  question_id uuid references public.questions(id) on delete set null,
  selected_answer text not null,
  is_correct boolean not null,
  buzzer_response_time integer not null default 0,
  answer_response_time integer not null default 0,
  created_at timestamptz not null default now()
);

-- INDEXES FOR FAST FILTERING & LEADERBOARDS
create index if not exists idx_questions_diff_active on public.questions(difficulty, is_active);
create index if not exists idx_questions_category on public.questions(category);
create index if not exists idx_matches_event_id on public.matches(event_id);
create index if not exists idx_matches_map_id on public.matches(map_id);
create index if not exists idx_matches_completed_at on public.matches(completed_at desc);
create index if not exists idx_matches_difficulty on public.matches(difficulty);
create index if not exists idx_match_players_match_id on public.match_players(match_id);
create index if not exists idx_match_players_nickname on public.match_players(lower(nickname));
create index if not exists idx_match_players_score on public.match_players(final_score desc, final_distance desc);
create index if not exists idx_answer_logs_match_id on public.answer_logs(match_id);
create index if not exists idx_answer_logs_player_id on public.answer_logs(player_id);

-- ROW LEVEL SECURITY (RLS)
alter table public.events enable row level security;
alter table public.questions enable row level security;
alter table public.maps enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.answer_logs enable row level security;

-- Public read access ONLY to event names, active questions, and active maps
drop policy if exists "Public read events" on public.events;
create policy "Public read events" on public.events
  for select to anon, authenticated using (true);

drop policy if exists "Admin manage events" on public.events;
create policy "Admin manage events" on public.events
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read active questions" on public.questions;
create policy "Public read active questions" on public.questions
  for select to anon using (is_active = true);

drop policy if exists "Admin manage questions" on public.questions;
create policy "Admin manage questions" on public.questions
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read active maps" on public.maps;
create policy "Public read active maps" on public.maps
  for select to anon using (is_active = true);

drop policy if exists "Admin manage maps" on public.maps;
create policy "Admin manage maps" on public.maps
  for all to authenticated using (true) with check (true);

-- Private match history & answer logs: strictly restricted to authenticated Admins!
drop policy if exists "Admin read matches" on public.matches;
create policy "Admin read matches" on public.matches
  for all to authenticated using (true) with check (true);

drop policy if exists "Admin read match_players" on public.match_players;
create policy "Admin read match_players" on public.match_players
  for all to authenticated using (true) with check (true);

drop policy if exists "Admin read answer_logs" on public.answer_logs;
create policy "Admin read answer_logs" on public.answer_logs
  for all to authenticated using (true) with check (true);

-- Idempotent RPC to submit completed matches from offline/online devices without exposing private SELECT access
create or replace function public.submit_match_result(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match_id uuid;
  v_event_id uuid;
  v_event_name text;
  v_map_id text;
  v_winner_id uuid;
  v_started_at timestamptz;
  v_completed_at timestamptz;
  v_duration_seconds integer;
  v_player jsonb;
  v_player_id uuid;
  v_is_winner boolean;
  v_log jsonb;
  v_log_player_id uuid;
  v_q_id uuid;
begin
  if nullif(payload->>'id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'Invalid match id UUID';
  end if;
  v_match_id := (payload->>'id')::uuid;

  v_event_id := null;
  if nullif(payload->>'event_id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select id into v_event_id from public.events where id = (payload->>'event_id')::uuid;
  end if;

  v_event_name := nullif(trim(coalesce(payload->>'event_name', '')), '');
  if v_event_name is null and v_event_id is not null then
    select name into v_event_name from public.events where id = v_event_id;
  end if;
  v_event_name := coalesce(v_event_name, 'Event');

  select id into v_map_id from public.maps where id = payload->>'map_id';

  v_started_at := coalesce((payload->>'started_at')::timestamptz, now());
  v_completed_at := coalesce((payload->>'completed_at')::timestamptz, now());
  v_duration_seconds := coalesce(
    nullif(payload->>'duration_seconds', '')::int,
    greatest(0, round(extract(epoch from (v_completed_at - v_started_at)))::int)
  );

  insert into public.matches (
    id, event_id, event_name, map_id, difficulty, player_count, question_count,
    status, started_at, completed_at, duration_seconds
  ) values (
    v_match_id,
    v_event_id,
    v_event_name,
    v_map_id,
    case when payload->>'difficulty' in ('easy', 'medium', 'hard') then payload->>'difficulty' else 'easy' end,
    greatest(2, least(4, coalesce((payload->>'player_count')::int, 2))),
    greatest(1, coalesce((payload->>'question_count')::int, 10)),
    coalesce(nullif(payload->>'status', ''), 'completed'),
    v_started_at,
    v_completed_at,
    greatest(0, v_duration_seconds)
  )
  on conflict (id) do update set
    event_id = coalesce(excluded.event_id, public.matches.event_id),
    event_name = case when excluded.event_name <> '' then excluded.event_name else public.matches.event_name end,
    map_id = coalesce(excluded.map_id, public.matches.map_id),
    difficulty = excluded.difficulty,
    player_count = excluded.player_count,
    question_count = excluded.question_count,
    completed_at = excluded.completed_at,
    duration_seconds = greatest(excluded.duration_seconds, public.matches.duration_seconds);

  v_winner_id := null;
  if nullif(payload->>'winner_player_id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    v_winner_id := (payload->>'winner_player_id')::uuid;
  end if;

  for v_player in select * from jsonb_array_elements(coalesce(payload->'players', '[]'::jsonb))
  loop
    if nullif(v_player->>'id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_player_id := (v_player->>'id')::uuid;
    else
      v_player_id := gen_random_uuid();
    end if;

    v_is_winner := coalesce(
      (v_player->>'is_winner')::boolean,
      (v_winner_id is not null and v_player_id = v_winner_id),
      coalesce((v_player->>'ranking')::int, 99) = 1
    );

    insert into public.match_players (
      id, match_id, nickname, player_color, car_type,
      final_score, correct_answers, incorrect_answers, final_distance, ranking, is_winner
    ) values (
      v_player_id,
      v_match_id,
      coalesce(nullif(trim(v_player->>'nickname'), ''), 'Player'),
      coalesce(nullif(v_player->>'player_color', ''), 'red'),
      coalesce(nullif(v_player->>'car_type', ''), 'kart'),
      coalesce((v_player->>'final_score')::int, 0),
      coalesce((v_player->>'correct_answers')::int, 0),
      coalesce((v_player->>'incorrect_answers')::int, 0),
      coalesce((v_player->>'final_distance')::int, 0),
      coalesce((v_player->>'ranking')::int, 1),
      v_is_winner
    )
    on conflict (id) do update set
      nickname = excluded.nickname,
      player_color = excluded.player_color,
      car_type = excluded.car_type,
      final_score = excluded.final_score,
      correct_answers = excluded.correct_answers,
      incorrect_answers = excluded.incorrect_answers,
      final_distance = excluded.final_distance,
      ranking = excluded.ranking,
      is_winner = excluded.is_winner;
  end loop;

  if v_winner_id is not null and exists (
    select 1 from public.match_players where id = v_winner_id and match_id = v_match_id
  ) then
    update public.matches set winner_player_id = v_winner_id where id = v_match_id;
  end if;

  for v_log in select * from jsonb_array_elements(coalesce(payload->'answer_logs', '[]'::jsonb))
  loop
    if nullif(v_log->>'player_id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_log_player_id := (v_log->>'player_id')::uuid;
    else
      continue;
    end if;

    if not exists (select 1 from public.match_players where id = v_log_player_id and match_id = v_match_id) then
      continue;
    end if;

    v_q_id := null;
    if nullif(v_log->>'question_id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      select id into v_q_id from public.questions where id = (v_log->>'question_id')::uuid;
    end if;

    insert into public.answer_logs (
      id, match_id, player_id, question_id, selected_answer,
      is_correct, buzzer_response_time, answer_response_time, created_at
    ) values (
      case
        when nullif(v_log->>'id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then (v_log->>'id')::uuid
        else gen_random_uuid()
      end,
      v_match_id,
      v_log_player_id,
      v_q_id,
      coalesce(v_log->>'selected_answer', ''),
      coalesce((v_log->>'is_correct')::boolean, false),
      coalesce((v_log->>'buzzer_response_time')::int, 0),
      coalesce((v_log->>'answer_response_time')::int, 0),
      coalesce((v_log->>'created_at')::timestamptz, now())
    ) on conflict (id) do nothing;
  end loop;

  return jsonb_build_object('status', 'synced', 'match_id', v_match_id);
end;
$$;

grant execute on function public.submit_match_result(jsonb) to anon, authenticated;

-- Seed default event & 6 racing maps
insert into public.events (id, name, center_name)
values ('00000000-0000-4000-8000-000000000001', 'English Festival 2026', 'English Buzzer Racing')
on conflict (id) do nothing;

insert into public.maps (id, name, description, preview_image, theme_config, is_active) values
  ('classic', 'Classic Racing', 'Sunny Grand Prix circuit with red-white curbs and checkered banners.', '/src/assets/images/map_classic_racing_1796373809879.jpg', '{"accent":"#2563EB","trackColor":"#334155"}', true),
  ('christmas', 'Christmas Racing', 'Snowy winter track with candy cane curbs and twinkling holiday trees.', '/src/assets/images/map_christmas_racing_1796373809381.jpg', '{"accent":"#DC2626","trackColor":"#1E293B"}', true),
  ('halloween', 'Halloween Racing', 'Moonlit pumpkin circuit with glowing lanterns and friendly bats.', '/src/assets/images/map_halloween_racing_1796373811609.jpg', '{"accent":"#F97316","trackColor":"#2E1065"}', true),
  ('jungle', 'Jungle Adventure', 'Wooden tropical bridge through lush palm trees and sunlit waterfalls.', '/src/assets/images/map_jungle_adventure_1796373811199.jpg', '{"accent":"#16A34A","trackColor":"#78350F"}', true),
  ('space', 'Space Racing', 'Rainbow starlight highway floating past glowing planets and nebulae.', '/src/assets/images/map_space_racing_1796373811805.jpg', '{"accent":"#8B5CF6","trackColor":"#0F172A"}', true),
  ('ocean', 'Ocean Racing', 'Sunlit coral reef seabed track surrounded by bubbles and seashells.', '/src/assets/images/map_ocean_racing_1796373814395.jpg', '{"accent":"#0891B2","trackColor":"#0C4A6E"}', true)
on conflict (id) do nothing;

-- ============================================================================
-- 7. PASSWORD-ONLY ADMIN AUTHENTICATION & PROTECTED ADMIN RPCs
-- No email or Supabase Auth user creation required; hashed with pgcrypto bcrypt
-- ============================================================================

create table if not exists public.admin_config (
  id integer primary key check (id = 1),
  password_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_config enable row level security;
-- Intentionally NO anon/authenticated SELECT/INSERT/UPDATE policies on admin_config

create or replace function public.admin_status()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'is_configured',
    exists (select 1 from public.admin_config where id = 1)
  );
$$;

create or replace function public.admin_claim_password(p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if length(trim(coalesce(p_password, ''))) < 4 then
    raise exception 'Password must be at least 4 characters';
  end if;

  if exists (select 1 from public.admin_config where id = 1) then
    raise exception 'Admin password is already configured';
  end if;

  insert into public.admin_config (id, password_hash)
  values (1, crypt(p_password, gen_salt('bf')));

  return jsonb_build_object('status', 'claimed');
end;
$$;

create or replace function public.admin_verify_password(p_password text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.admin_config
    where id = 1
      and password_hash = crypt(coalesce(p_password, ''), password_hash)
  );
$$;

create or replace function public.admin_change_password(
  p_current_password text,
  p_new_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.admin_verify_password(p_current_password) then
    raise exception 'Incorrect current password';
  end if;

  if length(trim(coalesce(p_new_password, ''))) < 4 then
    raise exception 'New password must be at least 4 characters';
  end if;

  update public.admin_config
  set password_hash = crypt(p_new_password, gen_salt('bf')),
      updated_at = now()
  where id = 1;

  return jsonb_build_object('status', 'updated');
end;
$$;

create or replace function public.admin_list_matches(p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_result jsonb;
begin
  if not public.admin_verify_password(p_password) then
    raise exception 'Unauthorized';
  end if;

  select coalesce(jsonb_agg(row_obj), '[]'::jsonb)
  into v_result
  from (
    select jsonb_build_object(
      'id', m.id,
      'event_id', m.event_id,
      'event_name', coalesce(nullif(m.event_name, ''), ev.name, 'Event'),
      'map_id', m.map_id,
      'map_name', coalesce(mp_ref.name, m.map_id, 'Classic Racing'),
      'difficulty', m.difficulty,
      'player_count', m.player_count,
      'question_count', m.question_count,
      'status', m.status,
      'started_at', m.started_at,
      'completed_at', m.completed_at,
      'duration_seconds', coalesce(
        nullif(m.duration_seconds, 0),
        greatest(0, round(extract(epoch from (m.completed_at - m.started_at)))::int)
      ),
      'winner_player_id', m.winner_player_id,
      'match_players', coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'id', mp.id,
            'match_id', mp.match_id,
            'nickname', mp.nickname,
            'player_color', mp.player_color,
            'car_type', mp.car_type,
            'final_score', mp.final_score,
            'correct_answers', mp.correct_answers,
            'incorrect_answers', mp.incorrect_answers,
            'final_distance', mp.final_distance,
            'ranking', mp.ranking,
            'is_winner', coalesce(mp.is_winner, mp.id = m.winner_player_id, mp.ranking = 1)
          )
          order by mp.ranking asc, mp.final_score desc
        )
        from public.match_players mp
        where mp.match_id = m.id
      ), '[]'::jsonb),
      'answer_logs', coalesce((
        select jsonb_agg(to_jsonb(al) order by al.created_at asc)
        from public.answer_logs al
        where al.match_id = m.id
      ), '[]'::jsonb)
    ) as row_obj
    from public.matches m
    left join public.events ev on ev.id = m.event_id
    left join public.maps mp_ref on mp_ref.id = m.map_id
    order by m.completed_at desc
    limit 200
  ) t;

  return v_result;
end;
$$;

create or replace function public.admin_upsert_questions(
  p_password text,
  p_questions jsonb
)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_item jsonb;
  v_count integer := 0;
begin
  if not public.admin_verify_password(p_password) then
    raise exception 'Unauthorized';
  end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_questions, '[]'::jsonb))
  loop
    insert into public.questions (
      id, question_text, option_a, option_b, option_c, option_d,
      correct_option, explanation, difficulty, category, image_url, is_active
    ) values (
      coalesce(nullif(v_item->>'id', '')::uuid, gen_random_uuid()),
      coalesce(v_item->>'question_text', ''),
      coalesce(v_item->>'option_a', ''),
      coalesce(v_item->>'option_b', ''),
      coalesce(v_item->>'option_c', ''),
      coalesce(v_item->>'option_d', ''),
      coalesce(v_item->>'correct_option', 'A'),
      coalesce(v_item->>'explanation', ''),
      coalesce(v_item->>'difficulty', 'easy'),
      coalesce(v_item->>'category', 'Vocabulary'),
      nullif(v_item->>'image_url', ''),
      coalesce((v_item->>'is_active')::boolean, true)
    )
    on conflict (id) do update set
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
      is_active = excluded.is_active;

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

create or replace function public.admin_toggle_question(
  p_password text,
  p_id uuid,
  p_is_active boolean
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.admin_verify_password(p_password) then
    raise exception 'Unauthorized';
  end if;

  update public.questions
  set is_active = p_is_active
  where id = p_id;
end;
$$;

create or replace function public.admin_create_event(
  p_password text,
  p_event jsonb
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.admin_verify_password(p_password) then
    raise exception 'Unauthorized';
  end if;

  insert into public.events (id, name, center_name, created_at)
  values (
    coalesce(nullif(p_event->>'id', '')::uuid, gen_random_uuid()),
    coalesce(p_event->>'name', 'Event'),
    coalesce(p_event->>'center_name', 'English Buzzer Racing'),
    coalesce((p_event->>'created_at')::timestamptz, now())
  )
  on conflict (id) do nothing;
end;
$$;

create or replace function public.admin_update_map(
  p_password text,
  p_map jsonb
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.admin_verify_password(p_password) then
    raise exception 'Unauthorized';
  end if;

  update public.maps
  set
    name = coalesce(p_map->>'name', name),
    description = coalesce(p_map->>'description', description),
    preview_image = coalesce(p_map->>'preview_image', preview_image),
    is_active = coalesce((p_map->>'is_active')::boolean, is_active)
  where id = p_map->>'id';
end;
$$;

create or replace function public.public_leaderboard()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_obj), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', mp.id,
      'match_id', m.id,
      'nickname', mp.nickname,
      'player_color', mp.player_color,
      'car_type', mp.car_type,
      'final_score', mp.final_score,
      'correct_answers', mp.correct_answers,
      'final_distance', mp.final_distance,
      'ranking', mp.ranking,
      'is_winner', coalesce(mp.is_winner, mp.id = m.winner_player_id, mp.ranking = 1),
      'difficulty', m.difficulty,
      'map_id', m.map_id,
      'event_id', m.event_id,
      'completed_at', m.completed_at
    ) as row_obj
    from public.match_players mp
    join public.matches m on m.id = mp.match_id
    order by mp.final_score desc, mp.final_distance desc, mp.correct_answers desc, m.completed_at desc
    limit 100
  ) t;
$$;

grant execute on function public.admin_status() to anon, authenticated;
grant execute on function public.admin_claim_password(text) to anon, authenticated;
grant execute on function public.admin_verify_password(text) to anon, authenticated;
grant execute on function public.admin_change_password(text, text) to anon, authenticated;
grant execute on function public.admin_list_matches(text) to anon, authenticated;
grant execute on function public.admin_upsert_questions(text, jsonb) to anon, authenticated;
grant execute on function public.admin_toggle_question(text, uuid, boolean) to anon, authenticated;
grant execute on function public.admin_create_event(text, jsonb) to anon, authenticated;
grant execute on function public.admin_update_map(text, jsonb) to anon, authenticated;
grant execute on function public.public_leaderboard() to anon, authenticated;

