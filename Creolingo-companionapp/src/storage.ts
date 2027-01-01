import { STORAGE_KEY } from './constants';
import { GameMode, GameState, SavedRoomSummary, WordEntry } from './types';
import { createId } from './utils';

const RECENT_ROOMS_KEY = 'creolingo-companion:recent-rooms:v1';
const CLIENT_ID_KEY = 'creolingo-companion:client-id:v1';
const LAST_NICKNAME_KEY = 'creolingo-companion:last-nickname:v1';
const MAX_RECENT_ROOMS = 8;

export function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing && existing.trim()) return existing.trim();
    const created = createId();
    localStorage.setItem(CLIENT_ID_KEY, created);
    return created;
  } catch {
    return createId();
  }
}

export function loadLastNickname(): string {
  try {
    return localStorage.getItem(LAST_NICKNAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveLastNickname(nickname: string): void {
  try {
    localStorage.setItem(LAST_NICKNAME_KEY, nickname.trim().slice(0, 24));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeGameState(parsed);
  } catch {
    return null;
  }
}

export function saveGame(state: GameState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function sanitizeGameState(input: unknown): GameState | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Partial<GameState>;
  if (!Array.isArray(obj.words)) return null;

  const mode: GameMode = obj.mode === 'expert' ? 'expert' : 'base';
  const now = Date.now();
  const words: WordEntry[] = (obj.words as unknown[])
    .filter(
      (w): w is Partial<WordEntry> & { pronunciation: string; meaning: string } =>
        Boolean(w) &&
        typeof w === 'object' &&
        typeof (w as Partial<WordEntry>).pronunciation === 'string' &&
        typeof (w as Partial<WordEntry>).meaning === 'string' &&
        ((w as Partial<WordEntry>).pronunciation ?? '').trim().length > 0 &&
        ((w as Partial<WordEntry>).meaning ?? '').trim().length > 0
    )
    .map((w) => ({
      id: typeof w.id === 'string' && w.id ? w.id : createId(),
      pronunciation: w.pronunciation.trim(),
      meaning: w.meaning.trim(),
      generation:
        typeof w.generation === 'number' && Number.isFinite(w.generation) && w.generation >= 0
          ? Math.floor(w.generation)
          : 0,
      category: w.category,
      note: typeof w.note === 'string' && w.note.trim() ? w.note.trim() : undefined,
      isCore: Boolean(w.isCore),
      createdAt: typeof w.createdAt === 'number' ? w.createdAt : now,
      updatedAt: typeof w.updatedAt === 'number' ? w.updatedAt : now,
    }));

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : createId(),
    roomCode:
      typeof obj.roomCode === 'string' && /^[A-Z2-9]{6}$/.test(obj.roomCode)
        ? obj.roomCode
        : undefined,
    tribeName:
      typeof obj.tribeName === 'string' && obj.tribeName.trim()
        ? obj.tribeName.trim()
        : 'Tribù senza nome',
    mode,
    phase: obj.phase === 'lobby' ? 'lobby' : 'playing',
    leaderClientId:
      typeof obj.leaderClientId === 'string' && obj.leaderClientId.trim()
        ? obj.leaderClientId.trim()
        : undefined,
    currentTurnClientId:
      typeof obj.currentTurnClientId === 'string' && obj.currentTurnClientId.trim()
        ? obj.currentTurnClientId.trim()
        : undefined,
    currentGeneration:
      typeof obj.currentGeneration === 'number' && obj.currentGeneration >= 0
        ? Math.min(Math.floor(obj.currentGeneration), mode === 'expert' ? 5 : 3)
        : 0,
    players: Array.isArray(obj.players) ? obj.players : [],
    words,
    startedAt: typeof obj.startedAt === 'number' ? obj.startedAt : now,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : now,
  };
}

export function exportGameAsJson(state: GameState): void {
  const slug = state.tribeName
    .toLowerCase()
    .replace(/[^a-z0-9àèéìòù]+/gi, '-')
    .replace(/^-|-$/g, '') || 'creolingo';
  const date = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `creolingo-${slug}-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatDictionaryAsText(state: GameState): string {
  const sorted = [...state.words].sort((a, b) =>
    a.pronunciation.localeCompare(b.pronunciation, 'it', { sensitivity: 'base' })
  );
  const roomLine = state.roomCode ? ` | Stanza: ${state.roomCode}` : '';
  const lines = [
    `Dizionario Creolingo — ${state.tribeName}`,
    `Modalità: ${state.mode === 'expert' ? 'Esperto' : 'Base'} | Generazione attuale: ${state.currentGeneration} | Parole: ${state.words.length}${roomLine}`,
    '',
    ...sorted.map((w) => {
      const note = w.note ? ` (${w.note})` : '';
      return `- ${w.pronunciation} = ${w.meaning} [Gen ${w.generation}]${note}`;
    }),
  ];
  return lines.join('\n');
}

export function loadRecentRooms(): SavedRoomSummary[] {
  try {
    const raw = localStorage.getItem(RECENT_ROOMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (r): r is SavedRoomSummary =>
          Boolean(r) &&
          typeof r === 'object' &&
          typeof r.roomCode === 'string' &&
          typeof r.gameId === 'string' &&
          typeof r.tribeName === 'string'
      )
      .slice(0, MAX_RECENT_ROOMS);
  } catch {
    return [];
  }
}

export function rememberRecentRoom(state: GameState): SavedRoomSummary[] {
  if (!state.roomCode) return loadRecentRooms();
  const entry: SavedRoomSummary = {
    roomCode: state.roomCode,
    gameId: state.id,
    tribeName: state.tribeName,
    mode: state.mode,
    currentGeneration: state.currentGeneration,
    wordCount: state.words.length,
    updatedAt: state.updatedAt || Date.now(),
  };
  const next = [
    entry,
    ...loadRecentRooms().filter((r) => r.roomCode !== state.roomCode),
  ].slice(0, MAX_RECENT_ROOMS);
  try {
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function forgetRecentRoom(roomCode: string): SavedRoomSummary[] {
  const next = loadRecentRooms().filter((r) => r.roomCode !== roomCode);
  try {
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
