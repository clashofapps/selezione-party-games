export type GameMode = 'base' | 'expert';

export type GamePhase = 'lobby' | 'playing';

export type SortMode = 'pronunciation' | 'meaning' | 'newest' | 'generation';

export type SyncStatus = 'offline' | 'connecting' | 'live' | 'syncing' | 'error';

export type WordCategory =
  | 'base'
  | 'quotidiano'
  | 'concetto'
  | 'militare'
  | 'scienza'
  | 'meraviglia';

export interface PlayerEntry {
  id: string;
  gameId: string;
  clientId: string;
  nickname: string;
  joinedAt: number;
}

export interface WordEntry {
  id: string;
  /** Parola inventata (pronuncia nella nuova lingua) */
  pronunciation: string;
  /** Significato in italiano */
  meaning: string;
  /** Generazione in cui è stata introdotta (0 = Generazione 0) */
  generation: number;
  /** Categoria opzionale (es. segnali sviluppo in modalità Esperto) */
  category?: WordCategory;
  /** Nota opzionale (accento, etimologia, gesto associato) */
  note?: string;
  /** True se fa parte delle 4 parole obbligatorie della Generazione 0 */
  isCore?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface GameState {
  id: string;
  /** Codice stanza condivisibile (presente quando sincronizzata su Supabase) */
  roomCode?: string;
  tribeName: string;
  mode: GameMode;
  phase: GamePhase;
  leaderClientId?: string;
  currentTurnClientId?: string;
  currentGeneration: number;
  players: PlayerEntry[];
  words: WordEntry[];
  startedAt: number;
  updatedAt: number;
}

export interface SavedRoomSummary {
  roomCode: string;
  gameId: string;
  tribeName: string;
  mode: GameMode;
  currentGeneration: number;
  wordCount: number;
  updatedAt: number;
}

export interface GenerationInfo {
  number: number;
  shortLabel: string;
  title: string;
  subtitle: string;
}
