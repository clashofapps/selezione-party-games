import { GameMode, GenerationInfo, WordCategory } from './types';

export const STORAGE_KEY = 'creolingo-companion:current-game:v1';

export const GEN_ZERO_TARGET = 18;

export const MANDATORY_GEN_ZERO_MEANINGS = ['Sì', 'No', 'Io', 'Sapere'] as const;

export const SUGGESTED_TRIBE_NAMES = [
  'Tribù del Fiume',
  'Nomadi della Pietra',
  'Popolo del Vento',
  'Figli del Fuoco',
  'Clan della Luna',
  'Voci dell’Aurora',
];

export const GENERATIONS: GenerationInfo[] = [
  {
    number: 0,
    shortLabel: 'Gen 0',
    title: 'Generazione 0 · Fondamenta',
    subtitle: 'Create 18 parole di base partendo dalle carte rupestri (4 obbligatorie: Sì, No, Io, Sapere).',
  },
  {
    number: 1,
    shortLabel: 'Gen 1',
    title: 'Generazione 1 · Albori',
    subtitle: 'Il Mentore spiega concetti semplici usando solo la vostra nuova lingua e i gesti.',
  },
  {
    number: 2,
    shortLabel: 'Gen 2',
    title: 'Generazione 2 · Evoluzione',
    subtitle: 'La lingua si arricchisce: combinate le parole già create per definire nuove idee.',
  },
  {
    number: 3,
    shortLabel: 'Gen 3',
    title: 'Generazione 3 · Civiltà',
    subtitle: 'Sfida finale della modalità Base: riuscite a superare l’ultima spiegazione?',
  },
  {
    number: 4,
    shortLabel: 'Gen 4',
    title: 'Generazione 4 · Progresso',
    subtitle: 'Concetti astratti e tecnologie moderne prendono forma nel vostro lessico.',
  },
  {
    number: 5,
    shortLabel: 'Gen 5',
    title: 'Generazione 5 · Futuro',
    subtitle: 'Apice della modalità Esperto: completate il dizionario della civiltà.',
  },
];

export function getMaxGeneration(mode: GameMode): number {
  return mode === 'expert' ? 5 : 3;
}

export function getGenerationInfo(gen: number): GenerationInfo {
  return (
    GENERATIONS.find((g) => g.number === gen) ?? {
      number: gen,
      shortLabel: `Gen ${gen}`,
      title: `Generazione ${gen}`,
      subtitle: 'Arricchite il dizionario condiviso.',
    }
  );
}

export const CATEGORY_META: Record<
  WordCategory,
  { label: string; colorClass: string }
> = {
  base: { label: 'Base', colorClass: 'cat-base' },
  quotidiano: { label: 'Quotidiano', colorClass: 'cat-quotidiano' },
  concetto: { label: 'Concetto', colorClass: 'cat-concetto' },
  militare: { label: 'Militare', colorClass: 'cat-militare' },
  scienza: { label: 'Scienza', colorClass: 'cat-scienza' },
  meraviglia: { label: 'Meraviglia', colorClass: 'cat-meraviglia' },
};

export const CATEGORY_OPTIONS: WordCategory[] = [
  'base',
  'quotidiano',
  'concetto',
  'militare',
  'scienza',
  'meraviglia',
];
