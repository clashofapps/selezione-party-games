-- Migrazione additiva: lobby QR, giocatori, Capotribù con failover e gestione turni
alter table public.games
  add column if not exists phase text not null default 'lobby';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'games_phase_check'
      and conrelid = 'public.games'::regclass
  ) then
    alter table public.games
      add constraint games_phase_check check (phase in ('lobby', 'playing'));
  end if;
end;
$$;

alter table public.games
  add column if not exists leader_client_id text;

alter table public.games
  add column if not exists current_turn_client_id text;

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

alter table public.players replica identity full;
alter table public.players enable row level security;

grant select, insert, update, delete on public.players to anon, authenticated;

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

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'players'
  ) then
    alter publication supabase_realtime add table public.players;
  end if;
end;
$$;
