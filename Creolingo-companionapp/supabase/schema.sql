-- Schema Supabase per Creolingo Companion App
-- Eseguire in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Tabella partite (stanze condivise tramite room_code)
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-Z2-9]{6}$'),
  tribe_name text not null check (char_length(trim(tribe_name)) between 1 and 60),
  mode text not null default 'base' check (mode in ('base', 'expert')),
  phase text not null default 'lobby' check (phase in ('lobby', 'playing')),
  leader_client_id text check (leader_client_id is null or char_length(trim(leader_client_id)) between 1 and 80),
  current_turn_client_id text check (current_turn_client_id is null or char_length(trim(current_turn_client_id)) between 1 and 80),
  current_generation integer not null default 0 check (current_generation between 0 and 5),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabella giocatori della stanza (ordine di ingresso + nickname)
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  client_id text not null check (char_length(trim(client_id)) between 1 and 80),
  nickname text not null check (char_length(trim(nickname)) between 1 and 24),
  joined_at timestamptz not null default now(),
  unique (game_id, client_id)
);

create index if not exists idx_players_game_id_joined_at
  on public.players (game_id, joined_at);

-- Replica identity completa per eventi DELETE affidabili in Realtime
alter table public.players replica identity full;

-- 3. Tabella parole del dizionario condiviso
create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  pronunciation text not null check (char_length(trim(pronunciation)) between 1 and 60),
  meaning text not null check (char_length(trim(meaning)) between 1 and 80),
  generation integer not null default 0 check (generation between 0 and 5),
  category text check (
    category is null
    or category in ('base', 'quotidiano', 'concetto', 'militare', 'scienza', 'meraviglia')
  ),
  note text check (note is null or char_length(note) <= 240),
  is_core boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_words_game_id_created_at
  on public.words (game_id, created_at);

-- Replica identity completa su words per ricevere game_id anche sugli eventi DELETE in Realtime
alter table public.words replica identity full;

-- 4. Trigger automatici per updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_games_updated_at on public.games;
create trigger trg_games_updated_at
  before update on public.games
  for each row execute function public.set_updated_at();

drop trigger if exists trg_words_updated_at on public.words;
create trigger trg_words_updated_at
  before update on public.words
  for each row execute function public.set_updated_at();

create or replace function public.touch_parent_game()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  update public.games
    set updated_at = now()
    where id = coalesce(new.game_id, old.game_id);
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_words_touch_game on public.words;
create trigger trg_words_touch_game
  after insert or update or delete on public.words
  for each row execute function public.touch_parent_game();

-- 5. Row Level Security (stanze collaborative via codice stanza, senza login)
alter table public.games enable row level security;
alter table public.players enable row level security;
alter table public.words enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.games to anon, authenticated;
grant select, insert, update, delete on public.players to anon, authenticated;
grant select, insert, update, delete on public.words to anon, authenticated;

drop policy if exists "games_select_public" on public.games;
create policy "games_select_public"
  on public.games for select
  to anon, authenticated
  using (true);

drop policy if exists "games_insert_public" on public.games;
create policy "games_insert_public"
  on public.games for insert
  to anon, authenticated
  with check (char_length(trim(tribe_name)) between 1 and 60);

drop policy if exists "games_update_public" on public.games;
create policy "games_update_public"
  on public.games for update
  to anon, authenticated
  using (true)
  with check (char_length(trim(tribe_name)) between 1 and 60);

drop policy if exists "players_select_public" on public.players;
create policy "players_select_public"
  on public.players for select
  to anon, authenticated
  using (true);

drop policy if exists "players_insert_public" on public.players;
create policy "players_insert_public"
  on public.players for insert
  to anon, authenticated
  with check (
    char_length(trim(client_id)) between 1 and 80
    and char_length(trim(nickname)) between 1 and 24
  );

drop policy if exists "players_update_public" on public.players;
create policy "players_update_public"
  on public.players for update
  to anon, authenticated
  using (true)
  with check (
    char_length(trim(client_id)) between 1 and 80
    and char_length(trim(nickname)) between 1 and 24
  );

drop policy if exists "players_delete_public" on public.players;
create policy "players_delete_public"
  on public.players for delete
  to anon, authenticated
  using (true);

drop policy if exists "words_select_public" on public.words;
create policy "words_select_public"
  on public.words for select
  to anon, authenticated
  using (true);

drop policy if exists "words_insert_public" on public.words;
create policy "words_insert_public"
  on public.words for insert
  to anon, authenticated
  with check (
    char_length(trim(pronunciation)) between 1 and 60
    and char_length(trim(meaning)) between 1 and 80
  );

drop policy if exists "words_update_public" on public.words;
create policy "words_update_public"
  on public.words for update
  to anon, authenticated
  using (true)
  with check (
    char_length(trim(pronunciation)) between 1 and 60
    and char_length(trim(meaning)) between 1 and 80
  );

drop policy if exists "words_delete_public" on public.words;
create policy "words_delete_public"
  on public.words for delete
  to anon, authenticated
  using (true);

-- 6. Pubblicazione Realtime per sincronizzare i telefoni al tavolo
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'games'
  ) then
    alter publication supabase_realtime add table public.games;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'players'
  ) then
    alter publication supabase_realtime add table public.players;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'words'
  ) then
    alter publication supabase_realtime add table public.words;
  end if;
end;
$$;
