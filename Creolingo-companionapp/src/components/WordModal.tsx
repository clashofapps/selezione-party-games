import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Plus, X } from 'lucide-react';
import { CATEGORY_META, CATEGORY_OPTIONS, getMaxGeneration } from '../constants';
import { GameMode, WordCategory, WordEntry } from '../types';
import { findDuplicatePronunciation, isMandatoryMeaning } from '../utils';

interface WordModalProps {
  mode: GameMode;
  currentGeneration: number;
  existingWords: WordEntry[];
  editingWord?: WordEntry | null;
  initialMeaning?: string;
  canSaveAndAdvanceTurn?: boolean;
  onSave: (
    data: {
      pronunciation: string;
      meaning: string;
      generation: number;
      category?: WordCategory;
      note?: string;
      isCore?: boolean;
    },
    options: { keepOpen?: boolean; advanceTurn?: boolean }
  ) => void;
  onClose: () => void;
}

export function WordModal({
  mode,
  currentGeneration,
  existingWords,
  editingWord,
  initialMeaning,
  canSaveAndAdvanceTurn = false,
  onSave,
  onClose,
}: WordModalProps) {
  const [pronunciation, setPronunciation] = useState(editingWord?.pronunciation ?? '');
  const [meaning, setMeaning] = useState(editingWord?.meaning ?? initialMeaning ?? '');
  const [generation, setGeneration] = useState<number>(
    editingWord?.generation ?? currentGeneration
  );
  const [category, setCategory] = useState<WordCategory | undefined>(
    editingWord?.category
  );
  const [note, setNote] = useState(editingWord?.note ?? '');
  const [error, setError] = useState('');

  const pronInputRef = useRef<HTMLInputElement>(null);
  const maxGen = getMaxGeneration(mode);
  const genOptions = Array.from({ length: maxGen + 1 }, (_, i) => i);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      pronInputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, []);

  const duplicate = findDuplicatePronunciation(
    existingWords,
    pronunciation,
    editingWord?.id
  );

  const submitWord = (options: { keepOpen?: boolean; advanceTurn?: boolean } = {}) => {
    const cleanPron = pronunciation.trim();
    const cleanMeaning = meaning.trim();

    if (!cleanPron) {
      setError('Inserisci la parola inventata (pronuncia).');
      pronInputRef.current?.focus();
      return;
    }
    if (!cleanMeaning) {
      setError('Inserisci il significato in italiano.');
      return;
    }

    onSave(
      {
        pronunciation: cleanPron,
        meaning: cleanMeaning,
        generation,
        category,
        note: note.trim() || undefined,
        isCore: editingWord?.isCore || (generation === 0 && isMandatoryMeaning(cleanMeaning)),
      },
      options
    );

    if (options.keepOpen) {
      setPronunciation('');
      setMeaning('');
      setNote('');
      setCategory(undefined);
      setError('');
      window.setTimeout(() => pronInputRef.current?.focus(), 20);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitWord();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="word-modal-title" className="modal-title">
            {editingWord ? 'Modifica parola' : 'Nuova parola'}
          </h2>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onClose}
            aria-label="Chiudi"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="field">
              <label className="field-label" htmlFor="word-pron">
                Parola inventata (pronuncia)
                <span className="field-hint">come si dice</span>
              </label>
              <input
                ref={pronInputRef}
                id="word-pron"
                type="text"
                className="input input-display"
                placeholder="es. Kora, Buma, Nali..."
                value={pronunciation}
                onChange={(e) => {
                  setPronunciation(e.target.value);
                  if (error) setError('');
                }}
                maxLength={60}
                autoComplete="off"
              />
            </div>

            {duplicate && (
              <div className="warning-box" role="status">
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  Attenzione: esiste già <strong>{duplicate.pronunciation}</strong> con
                  significato «{duplicate.meaning}» (Gen {duplicate.generation}).
                </span>
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="word-meaning">
                Significato
                <span className="field-hint">in italiano</span>
              </label>
              <input
                id="word-meaning"
                type="text"
                className="input"
                placeholder="es. Sole, Acqua, Sì, Macchina fotografica..."
                value={meaning}
                onChange={(e) => {
                  setMeaning(e.target.value);
                  if (error) setError('');
                }}
                maxLength={80}
                autoComplete="off"
              />
            </div>

            <div className="field">
              <span className="field-label">Generazione</span>
              <div className="pill-selector">
                {genOptions.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`pill-option ${generation === g ? 'active' : ''}`}
                    onClick={() => setGeneration(g)}
                  >
                    Gen {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field-label">
                Categoria
                <span className="field-hint">opzionale</span>
              </span>
              <div className="pill-selector">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pill-option ${category === cat ? 'active-cat' : ''}`}
                    onClick={() => setCategory(category === cat ? undefined : cat)}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="word-note">
                Note, accento o gesto
                <span className="field-hint">opzionale</span>
              </label>
              <textarea
                id="word-note"
                className="textarea"
                placeholder="es. Accentata sulla prima sillaba, deriva da Kora + Fuma..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={240}
              />
            </div>

            {error && (
              <div
                style={{
                  color: 'var(--danger)',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
                role="alert"
              >
                {error}
              </div>
            )}
          </div>

          <div className="modal-footer">
            {!editingWord && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => submitWord({ keepOpen: true })}
              >
                <Plus size={16} />
                Salva e aggiungi altra
              </button>
            )}
            {!editingWord && canSaveAndAdvanceTurn && (
              <button
                type="button"
                className="btn btn-sage"
                onClick={() => submitWord({ advanceTurn: true })}
              >
                Salva e passa turno
                <ArrowRight size={16} />
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Check size={16} />
              {editingWord ? 'Salva modifiche' : 'Aggiungi al dizionario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
