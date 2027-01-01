import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { GameMode, GamePhase, GameState, PlayerEntry, WordCategory, WordEntry } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_CODE_LENGTH = 6;

const VALID_CATEGORIES = new Set<WordCategory>([
  'base',
  'quotidiano',
  'concetto',
  'militare',
  'scienza',
  'meraviglia',
]);

interface DbGameRow {
  id: string;
  room_code: string;
  tribe_name: string;
  mode: string;
  phase: string | null;
  leader_client_id: string | null;
  current_turn_client_id: string | null;
  current_generation: number;
  started_at: string;
  updated_at: string;
}

interface DbPlayerRow {
  id: string;
  game_id: string;
  client_id: string;
  nickname: string;
  joined_at: string;
}

interface DbWordRow {
  id: string;
  game_id: string;
  pronunciation: string;
  meaning: string;
  generation: number;
  category: string | null;
  note: string | null;
  is_core: boolean;
  created_at: string;
  updated_at: string;
}

export function generateRoomCode(): string {
  const bytes = new Uint8Array(ROOM_CODE_LENGTH);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => ROOM_ALPHABET[b % ROOM_ALPHABET.length]).join('');
}

export function normalizeRoomCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(input: string): boolean {
  return /^[A-Z2-9]{6}$/.test(input);
}

export function buildRoomShareUrl(roomCode: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', roomCode);
  return url.toString();
}

export function getRoomCodeFromUrl(): string | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('room');
    if (!raw) return null;
    const normalized = normalizeRoomCode(raw);
    return isValidRoomCode(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

export function setRoomCodeInUrl(roomCode: string | null): void {
  try {
    const url = new URL(window.location.href);
    if (roomCode) {
      url.searchParams.set('room', roomCode);
    } else {
      url.searchParams.delete('room');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API failures
  }
}

export function sortPlayers(players: PlayerEntry[]): PlayerEntry[] {
  return [...players].sort((a, b) => {
    if (a.joinedAt !== b.joinedAt) return a.joinedAt - b.joinedAt;
    return a.clientId.localeCompare(b.clientId);
  });
}

function mapCategory(value: string | null): WordCategory | undefined {
  if (!value) return undefined;
  return VALID_CATEGORIES.has(value as WordCategory) ? (value as WordCategory) : undefined;
}

function mapDbPlayer(row: DbPlayerRow): PlayerEntry {
  return {
    id: row.id,
    gameId: row.game_id,
    clientId: row.client_id,
    nickname: row.nickname,
    joinedAt: Date.parse(row.joined_at) || Date.now(),
  };
}

function mapDbWord(row: DbWordRow): WordEntry {
  return {
    id: row.id,
    pronunciation: row.pronunciation,
    meaning: row.meaning,
    generation: row.generation,
    category: mapCategory(row.category),
    note: row.note ?? undefined,
    isCore: Boolean(row.is_core),
    createdAt: Date.parse(row.created_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
  };
}

function mapDbGame(
  row: DbGameRow,
  words: WordEntry[] = [],
  players: PlayerEntry[] = []
): GameState {
  const mode: GameMode = row.mode === 'expert' ? 'expert' : 'base';
  const phase: GamePhase = row.phase === 'playing' ? 'playing' : 'lobby';
  return {
    id: row.id,
    roomCode: row.room_code,
    tribeName: row.tribe_name,
    mode,
    phase,
    leaderClientId: row.leader_client_id ?? undefined,
    currentTurnClientId: row.current_turn_client_id ?? undefined,
    currentGeneration: row.current_generation,
    players: sortPlayers(players),
    words,
    startedAt: Date.parse(row.started_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
  };
}

function toDbWord(gameId: string, word: WordEntry) {
  return {
    id: word.id,
    game_id: gameId,
    pronunciation: word.pronunciation.trim(),
    meaning: word.meaning.trim(),
    generation: Math.max(0, Math.min(5, Math.floor(word.generation))),
    category: word.category ?? null,
    note: word.note?.trim() || null,
    is_core: Boolean(word.isCore),
  };
}

export async function createCloudGame(
  tribeName: string,
  mode: GameMode,
  initialWords: WordEntry[] = [],
  currentGeneration = 0,
  initialPhase: GamePhase = 'lobby'
): Promise<GameState> {
  if (!supabase) {
    throw new Error('Supabase non configurato');
  }

  let createdGame: DbGameRow | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const roomCode = generateRoomCode();
    const { data, error } = await supabase
      .from('games')
      .insert({
        room_code: roomCode,
        tribe_name: tribeName.trim().slice(0, 60) || 'Tribù senza nome',
        mode,
        phase: initialPhase,
        current_generation: Math.max(0, Math.min(mode === 'expert' ? 5 : 3, currentGeneration)),
      })
      .select('*')
      .single<DbGameRow>();

    if (!error && data) {
      createdGame = data;
      break;
    }

    lastError = error;
    if (error?.code !== '23505') {
      throw error;
    }
  }

  if (!createdGame) {
    throw lastError ?? new Error('Impossibile creare la stanza');
  }

  let savedWords: WordEntry[] = [];
  if (initialWords.length > 0) {
    const rowsToInsert = initialWords.map((w) => ({
      game_id: createdGame.id,
      pronunciation: w.pronunciation.trim().slice(0, 60),
      meaning: w.meaning.trim().slice(0, 80),
      generation: Math.max(0, Math.min(5, Math.floor(w.generation))),
      category: w.category ?? null,
      note: w.note?.trim().slice(0, 240) || null,
      is_core: Boolean(w.isCore),
    }));

    const { data: wordsData, error: wordsError } = await supabase
      .from('words')
      .insert(rowsToInsert)
      .select('*');

    if (wordsError) {
      throw wordsError;
    }
    savedWords = ((wordsData ?? []) as DbWordRow[]).map(mapDbWord);
  }

  return mapDbGame(createdGame, savedWords, []);
}

export async function fetchCloudGameByCode(roomCode: string): Promise<GameState | null> {
  if (!supabase) {
    throw new Error('Supabase non configurato');
  }
  const normalized = normalizeRoomCode(roomCode);
  if (!isValidRoomCode(normalized)) {
    return null;
  }

  const { data: gameRow, error: gameError } = await supabase
    .from('games')
    .select('*')
    .eq('room_code', normalized)
    .maybeSingle<DbGameRow>();

  if (gameError) {
    throw gameError;
  }
  if (!gameRow) {
    return null;
  }

  const [wordsRes, playersRes] = await Promise.all([
    supabase
      .from('words')
      .select('*')
      .eq('game_id', gameRow.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('players')
      .select('*')
      .eq('game_id', gameRow.id)
      .order('joined_at', { ascending: true }),
  ]);

  if (wordsRes.error) {
    throw wordsRes.error;
  }
  if (playersRes.error) {
    throw playersRes.error;
  }

  return mapDbGame(
    gameRow,
    ((wordsRes.data ?? []) as DbWordRow[]).map(mapDbWord),
    ((playersRes.data ?? []) as DbPlayerRow[]).map(mapDbPlayer)
  );
}

export interface JoinPlayerResult {
  player: PlayerEntry;
  reclaimed: boolean;
  position: number;
  oldClientId?: string;
}

export class NicknameOnlineError extends Error {
  constructor(nickname: string) {
    super(
      `Il nickname «${nickname}» è già online in questa stanza. Se sei un nuovo giocatore, scegline uno diverso.`
    );
    this.name = 'NicknameOnlineError';
  }
}

export async function joinCloudPlayer(
  gameId: string,
  clientId: string,
  nickname: string,
  onlineClientIds: Set<string> = new Set()
): Promise<JoinPlayerResult> {
  if (!supabase) {
    throw new Error('Supabase non configurato');
  }
  const cleanNick = nickname.trim().slice(0, 24);
  if (!cleanNick) {
    throw new Error('Inserisci un nickname valido');
  }

  const { data: allRows, error: fetchError } = await supabase
    .from('players')
    .select('*')
    .eq('game_id', gameId)
    .order('joined_at', { ascending: true });

  if (fetchError) {
    throw fetchError;
  }

  const rows = (allRows ?? []) as DbPlayerRow[];
  const normalizedTarget = cleanNick.toLocaleLowerCase('it');
  const nickIdx = rows.findIndex(
    (r) => r.nickname.trim().toLocaleLowerCase('it') === normalizedTarget
  );
  const selfIdx = rows.findIndex((r) => r.client_id === clientId);

  // Caso 1: esiste già un giocatore con lo stesso nickname
  if (nickIdx !== -1) {
    const existing = rows[nickIdx];

    if (existing.client_id === clientId) {
      if (existing.nickname === cleanNick) {
        return {
          player: mapDbPlayer(existing),
          reclaimed: false,
          position: nickIdx + 1,
        };
      }
      const { data: updated, error: updateError } = await supabase
        .from('players')
        .update({ nickname: cleanNick })
        .eq('id', existing.id)
        .select('*')
        .single<DbPlayerRow>();
      if (updateError || !updated) {
        throw updateError ?? new Error('Impossibile aggiornare il nickname');
      }
      return {
        player: mapDbPlayer(updated),
        reclaimed: false,
        position: nickIdx + 1,
      };
    }

    // Evita di sottrarre il posto a un giocatore attualmente online con quel nickname
    if (onlineClientIds.has(existing.client_id)) {
      throw new NicknameOnlineError(existing.nickname);
    }

    // Reclaim del posto precedente (mantiene joined_at e posizione in ordine turni!)
    const oldClientId = existing.client_id;
    if (selfIdx !== -1 && rows[selfIdx].id !== existing.id) {
      await supabase.from('players').delete().eq('id', rows[selfIdx].id);
    }

    const { data: reclaimedRow, error: reclaimError } = await supabase
      .from('players')
      .update({ client_id: clientId, nickname: existing.nickname })
      .eq('id', existing.id)
      .select('*')
      .single<DbPlayerRow>();

    if (reclaimError || !reclaimedRow) {
      throw reclaimError ?? new Error('Impossibile riprendere il posto');
    }

    // Aggiorna eventuali riferimenti al vecchio client_id su turno / leader
    const { data: gameRow } = await supabase
      .from('games')
      .select('leader_client_id, current_turn_client_id')
      .eq('id', gameId)
      .maybeSingle<{ leader_client_id: string | null; current_turn_client_id: string | null }>();

    if (gameRow) {
      const patch: Record<string, string> = {};
      if (gameRow.current_turn_client_id === oldClientId) {
        patch.current_turn_client_id = clientId;
      }
      if (gameRow.leader_client_id === oldClientId) {
        patch.leader_client_id = clientId;
      }
      if (Object.keys(patch).length > 0) {
        await supabase.from('games').update(patch).eq('id', gameId);
      }
    }

    return {
      player: mapDbPlayer(reclaimedRow),
      reclaimed: true,
      position: nickIdx + 1,
      oldClientId,
    };
  }

  // Caso 2: questo dispositivo ha già una riga con un nickname diverso -> rinomina
  if (selfIdx !== -1) {
    const { data: updated, error: updateError } = await supabase
      .from('players')
      .update({ nickname: cleanNick })
      .eq('id', rows[selfIdx].id)
      .select('*')
      .single<DbPlayerRow>();
    if (updateError || !updated) {
      throw updateError ?? new Error('Impossibile aggiornare il nickname');
    }
    return {
      player: mapDbPlayer(updated),
      reclaimed: false,
      position: selfIdx + 1,
    };
  }

  // Caso 3: nuovo giocatore -> inserito con joined_at = now() (diventa l'ultimo!)
  const { data: inserted, error: insertError } = await supabase
    .from('players')
    .insert({
      game_id: gameId,
      client_id: clientId,
      nickname: cleanNick,
    })
    .select('*')
    .single<DbPlayerRow>();

  if (insertError || !inserted) {
    throw insertError ?? new Error('Impossibile entrare nella stanza');
  }
  return {
    player: mapDbPlayer(inserted),
    reclaimed: false,
    position: rows.length + 1,
  };
}

export async function leaveCloudPlayer(gameId: string, clientId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('players')
    .delete()
    .eq('game_id', gameId)
    .eq('client_id', clientId);
  if (error) {
    throw error;
  }
}

/**
 * Promozione atomica del Capotribù (CAS: aggiorna solo se leader_client_id corrisponde ancora a expectedOldLeaderId)
 */
export async function claimCloudLeader(
  gameId: string,
  newLeaderClientId: string | null,
  expectedOldLeaderId: string | null
): Promise<boolean> {
  if (!supabase) return false;
  let query = supabase
    .from('games')
    .update({ leader_client_id: newLeaderClientId })
    .eq('id', gameId);

  if (expectedOldLeaderId === null) {
    query = query.is('leader_client_id', null);
  } else {
    query = query.eq('leader_client_id', expectedOldLeaderId);
  }

  const { data, error } = await query.select('id');
  if (error) {
    throw error;
  }
  return Array.isArray(data) && data.length > 0;
}

export async function forceSetCloudLeader(
  gameId: string,
  newLeaderClientId: string | null
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('games')
    .update({ leader_client_id: newLeaderClientId })
    .eq('id', gameId);
  if (error) {
    throw error;
  }
}

export async function updateCloudGameState(
  gameId: string,
  patch: Partial<{
    phase: GamePhase;
    currentGeneration: number;
    currentTurnClientId: string | null;
    leaderClientId: string | null;
  }>
): Promise<void> {
  if (!supabase) return;
  const payload: Record<string, unknown> = {};
  if (patch.phase !== undefined) payload.phase = patch.phase;
  if (patch.currentGeneration !== undefined) payload.current_generation = patch.currentGeneration;
  if (patch.currentTurnClientId !== undefined) payload.current_turn_client_id = patch.currentTurnClientId;
  if (patch.leaderClientId !== undefined) payload.leader_client_id = patch.leaderClientId;

  const { error } = await supabase.from('games').update(payload).eq('id', gameId);
  if (error) {
    throw error;
  }
}

export async function updateCloudGameGeneration(
  gameId: string,
  generation: number
): Promise<void> {
  await updateCloudGameState(gameId, { currentGeneration: generation });
}

export async function upsertCloudWord(
  gameId: string,
  word: WordEntry
): Promise<WordEntry> {
  if (!supabase) {
    throw new Error('Supabase non configurato');
  }
  const { data, error } = await supabase
    .from('words')
    .upsert(toDbWord(gameId, word), { onConflict: 'id' })
    .select('*')
    .single<DbWordRow>();

  if (error || !data) {
    throw error ?? new Error('Errore nel salvataggio della parola');
  }
  return mapDbWord(data);
}

export async function deleteCloudWord(wordId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('words').delete().eq('id', wordId);
  if (error) {
    throw error;
  }
}

export interface RealtimeCallbacks {
  onGameUpdate: (
    patch: Pick<
      GameState,
      | 'tribeName'
      | 'mode'
      | 'phase'
      | 'leaderClientId'
      | 'currentTurnClientId'
      | 'currentGeneration'
      | 'updatedAt'
    >
  ) => void;
  onPlayerUpsert: (player: PlayerEntry) => void;
  onPlayerDelete: (playerId: string, clientId?: string) => void;
  onWordUpsert: (word: WordEntry) => void;
  onWordDelete: (wordId: string) => void;
  onPresenceSync: (onlineClientIds: Set<string>) => void;
  onStatusChange: (status: 'connecting' | 'live' | 'error') => void;
}

export interface RealtimeSubscriptionHandle {
  unsubscribe: () => void;
  trackPlayer: (player: PlayerEntry | null) => Promise<void>;
}

export function subscribeToCloudGame(
  gameId: string,
  presenceKey: string,
  callbacks: RealtimeCallbacks
): RealtimeSubscriptionHandle {
  if (!supabase) {
    return {
      unsubscribe: () => undefined,
      trackPlayer: async () => undefined,
    };
  }

  callbacks.onStatusChange('connecting');
  let isSubscribed = false;
  let pendingTrack: PlayerEntry | null | undefined = undefined;

  const channel: RealtimeChannel = supabase
    .channel(`creolingo-game-${gameId}`, {
      config: {
        presence: { key: presenceKey },
      },
    })
    .on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState<{
        clientId?: string;
        isPlayer?: boolean;
      }>();
      const online = new Set<string>();
      for (const entries of Object.values(state)) {
        for (const item of entries) {
          if (item && item.isPlayer && typeof item.clientId === 'string') {
            online.add(item.clientId);
          }
        }
      }
      callbacks.onPresenceSync(online);
    })
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'games',
        filter: `id=eq.${gameId}`,
      },
      (payload) => {
        const row = payload.new as Partial<DbGameRow> | undefined;
        if (!row) return;
        callbacks.onGameUpdate({
          tribeName: typeof row.tribe_name === 'string' ? row.tribe_name : 'Tribù',
          mode: row.mode === 'expert' ? 'expert' : 'base',
          phase: row.phase === 'playing' ? 'playing' : 'lobby',
          leaderClientId: row.leader_client_id ?? undefined,
          currentTurnClientId: row.current_turn_client_id ?? undefined,
          currentGeneration:
            typeof row.current_generation === 'number' ? row.current_generation : 0,
          updatedAt: row.updated_at ? Date.parse(row.updated_at) || Date.now() : Date.now(),
        });
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'players',
        filter: `game_id=eq.${gameId}`,
      },
      (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const row = payload.new as DbPlayerRow | undefined;
          if (row && row.id && row.client_id && row.nickname) {
            callbacks.onPlayerUpsert(mapDbPlayer(row));
          }
        } else if (payload.eventType === 'DELETE') {
          const oldRow = payload.old as { id?: string; client_id?: string } | undefined;
          if (oldRow?.id) {
            callbacks.onPlayerDelete(oldRow.id, oldRow.client_id);
          }
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'words',
        filter: `game_id=eq.${gameId}`,
      },
      (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const row = payload.new as DbWordRow | undefined;
          if (row && row.id && row.pronunciation && row.meaning) {
            callbacks.onWordUpsert(mapDbWord(row));
          }
        } else if (payload.eventType === 'DELETE') {
          const oldRow = payload.old as { id?: string } | undefined;
          if (oldRow?.id) {
            callbacks.onWordDelete(oldRow.id);
          }
        }
      }
    )
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        isSubscribed = true;
        callbacks.onStatusChange('live');
        if (pendingTrack !== undefined) {
          if (pendingTrack) {
            await channel.track({
              clientId: pendingTrack.clientId,
              nickname: pendingTrack.nickname,
              isPlayer: true,
            });
          } else {
            await channel.untrack();
          }
        }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        callbacks.onStatusChange('error');
      }
    });

  return {
    unsubscribe: () => {
      void channel.untrack().catch(() => undefined);
      void supabase?.removeChannel(channel);
    },
    trackPlayer: async (player: PlayerEntry | null) => {
      pendingTrack = player;
      if (!isSubscribed) return;
      if (player) {
        await channel.track({
          clientId: player.clientId,
          nickname: player.nickname,
          isPlayer: true,
        });
      } else {
        await channel.untrack();
      }
    },
  };
}
