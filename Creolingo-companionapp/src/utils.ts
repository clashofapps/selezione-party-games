import { GameMode, GameState, SortMode, WordEntry } from './types';
import { MANDATORY_GEN_ZERO_MEANINGS, SUGGESTED_TRIBE_NAMES } from './constants';

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function pickRandomTribeName(): string {
  const idx = Math.floor(Math.random() * SUGGESTED_TRIBE_NAMES.length);
  return SUGGESTED_TRIBE_NAMES[idx];
}

export function createNewGame(tribeName: string, mode: GameMode): GameState {
  const now = Date.now();
  return {
    id: createId(),
    tribeName: tribeName.trim() || pickRandomTribeName(),
    mode,
    phase: 'playing',
    currentGeneration: 0,
    players: [],
    words: [],
    startedAt: now,
    updatedAt: now,
  };
}

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('it')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getIndexLetter(value: string): string {
  const normalized = normalizeText(value);
  if (!normalized) return '#';
  const first = normalized[0].toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '#';
}

export function isMandatoryMeaning(meaning: string): boolean {
  const norm = normalizeText(meaning);
  return MANDATORY_GEN_ZERO_MEANINGS.some((m) => normalizeText(m) === norm);
}

export function getMissingMandatoryMeanings(words: WordEntry[]): string[] {
  const existing = new Set(words.map((w) => normalizeText(w.meaning)));
  return MANDATORY_GEN_ZERO_MEANINGS.filter((m) => !existing.has(normalizeText(m)));
}

export function filterAndSortWords(
  words: WordEntry[],
  search: string,
  generationFilter: number | 'all',
  sortMode: SortMode
): WordEntry[] {
  const q = normalizeText(search);

  const filtered = words.filter((word) => {
    if (generationFilter !== 'all' && word.generation !== generationFilter) {
      return false;
    }
    if (!q) return true;
    return (
      normalizeText(word.pronunciation).includes(q) ||
      normalizeText(word.meaning).includes(q) ||
      normalizeText(word.note ?? '').includes(q)
    );
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortMode === 'pronunciation') {
      return a.pronunciation.localeCompare(b.pronunciation, 'it', {
        sensitivity: 'base',
      });
    }
    if (sortMode === 'meaning') {
      return a.meaning.localeCompare(b.meaning, 'it', {
        sensitivity: 'base',
      });
    }
    if (sortMode === 'generation') {
      if (a.generation !== b.generation) return a.generation - b.generation;
      return a.pronunciation.localeCompare(b.pronunciation, 'it', {
        sensitivity: 'base',
      });
    }
    // newest
    return b.createdAt - a.createdAt;
  });

  return sorted;
}

export interface WordGroup {
  key: string;
  label: string;
  words: WordEntry[];
}

export function groupWords(words: WordEntry[], sortMode: SortMode): WordGroup[] {
  const map = new Map<string, WordGroup>();

  for (const word of words) {
    let key: string;
    let label: string;

    if (sortMode === 'pronunciation') {
      const letter = getIndexLetter(word.pronunciation);
      key = `letter-${letter}`;
      label = letter;
    } else if (sortMode === 'meaning') {
      const letter = getIndexLetter(word.meaning);
      key = `letter-${letter}`;
      label = letter;
    } else if (sortMode === 'generation') {
      key = `gen-${word.generation}`;
      label = `Generazione ${word.generation}`;
    } else {
      key = 'all-newest';
      label = 'Aggiunte di recente';
    }

    const existing = map.get(key);
    if (existing) {
      existing.words.push(word);
    } else {
      map.set(key, { key, label, words: [word] });
    }
  }

  return Array.from(map.values());
}

export function findDuplicatePronunciation(
  words: WordEntry[],
  pronunciation: string,
  excludeId?: string
): WordEntry | undefined {
  const norm = normalizeText(pronunciation);
  if (!norm) return undefined;
  return words.find(
    (w) => w.id !== excludeId && normalizeText(w.pronunciation) === norm
  );
}
