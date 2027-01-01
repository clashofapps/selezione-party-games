import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Dices,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { GameMode, GameState, SavedRoomSummary } from '../types';
import { isValidRoomCode, normalizeRoomCode } from '../supabase';
import { pickRandomTribeName } from '../utils';

interface StartScreenProps {
  savedGame: GameState | null;
  recentRooms: SavedRoomSummary[];
  cloudEnabled: boolean;
  isBusy: boolean;
  joinError: string;
  onStartNew: (tribeName: string, mode: GameMode) => void;
  onJoinRoom: (roomCode: string) => void;
  onClearJoinError: () => void;
  onResume: () => void;
  onForgetRecent: (roomCode: string) => void;
  onImportJson: (file: File) => void;
}

export function StartScreen({
  savedGame,
  recentRooms,
  cloudEnabled,
  isBusy,
  joinError,
  onStartNew,
  onJoinRoom,
  onClearJoinError,
  onResume,
  onForgetRecent,
  onImportJson,
}: StartScreenProps) {
  const [tribeName, setTribeName] = useState('');
  const [mode, setMode] = useState<GameMode>('base');
  const [roomInput, setRoomInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    onStartNew(tribeName, mode);
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    const normalized = normalizeRoomCode(roomInput);
    if (!isValidRoomCode(normalized)) return;
    onJoinRoom(normalized);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  const normalizedRoom = normalizeRoomCode(roomInput);
  const otherRecentRooms = recentRooms.filter(
    (r) => r.roomCode !== savedGame?.roomCode
  );

  return (
    <div className="start-page">
      <div className="start-container">
        <div className="brand-hero">
          <div className="brand-mark">
            <div className="brand-icon" aria-hidden="true">
              <BookOpen size={26} strokeWidth={2.2} />
            </div>
          </div>
          <span className="brand-eyebrow">Companion App</span>
          <h1 className="brand-title">Creolingo</h1>
          <p className="brand-subtitle">
            Avvia la partita, inventa la tua lingua dalla Generazione 0 e condividi il dizionario in tempo reale al tavolo.
          </p>
        </div>

        {savedGame && (
          <div className="card resume-card">
            <div className="resume-info">
              <span className="resume-tag">
                {savedGame.roomCode ? (
                  <>
                    <Cloud size={12} />
                    Stanza {savedGame.roomCode}
                  </>
                ) : (
                  'Partita salvata in locale'
                )}
              </span>
              <h2 className="resume-name">{savedGame.tribeName}</h2>
              <span className="resume-meta">
                Gen {savedGame.currentGeneration} · {savedGame.words.length}{' '}
                {savedGame.words.length === 1 ? 'parola' : 'parole'} · Modalità{' '}
                {savedGame.mode === 'expert' ? 'Esperto' : 'Base'}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-sage"
              onClick={onResume}
              disabled={isBusy}
            >
              <Play size={16} />
              Riprendi
            </button>
          </div>
        )}

        <form className="card start-form" onSubmit={handleSubmit}>
          <div className="start-form-head">
            <h2 className="start-form-title">Nuova partita</h2>
            {cloudEnabled && (
              <span className="sync-chip sync-chip-live">
                <span className="sync-dot" />
                Cloud attivo
              </span>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="tribe-name">
              Nome della tribù o della lingua
              <span className="field-hint">opzionale</span>
            </label>
            <div className="input-with-btn">
              <input
                id="tribe-name"
                type="text"
                className="input"
                placeholder="es. Tribù del Fiume"
                value={tribeName}
                onChange={(e) => setTribeName(e.target.value)}
                maxLength={48}
                autoComplete="off"
                disabled={isBusy}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setTribeName(pickRandomTribeName())}
                title="Suggerisci un nome casuale"
                aria-label="Suggerisci un nome casuale"
                style={{ width: 46, height: 46, flexShrink: 0 }}
                disabled={isBusy}
              >
                <Dices size={19} />
              </button>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Modalità di gioco</span>
            <div className="mode-grid">
              <button
                type="button"
                className={`mode-card ${mode === 'base' ? 'active' : ''}`}
                onClick={() => setMode('base')}
                aria-pressed={mode === 'base'}
                disabled={isBusy}
              >
                <span className="mode-name">Base</span>
                <span className="mode-desc">Generazioni 0 → 3</span>
              </button>
              <button
                type="button"
                className={`mode-card ${mode === 'expert' ? 'active' : ''}`}
                onClick={() => setMode('expert')}
                aria-pressed={mode === 'expert'}
                disabled={isBusy}
              >
                <span className="mode-name">Esperto</span>
                <span className="mode-desc">Generazioni 0 → 5</span>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={isBusy}>
            {isBusy ? (
              <>
                <Loader2 size={18} className="spin" />
                Connessione...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                {cloudEnabled ? 'Crea stanza e inizia' : 'Inizia partita'}
              </>
            )}
          </button>
        </form>

        {cloudEnabled && (
          <form className="card join-card" onSubmit={handleJoinSubmit}>
            <div className="join-card-head">
              <Users size={17} />
              <span>Entra in una stanza esistente</span>
            </div>
            <div className="input-with-btn">
              <input
                id="room-code-input"
                type="text"
                className="input room-code-input"
                placeholder="ES. K7M3PQ"
                value={roomInput}
                onChange={(e) => {
                  setRoomInput(normalizeRoomCode(e.target.value));
                  if (joinError) onClearJoinError();
                }}
                maxLength={6}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={isBusy}
                aria-label="Codice stanza di 6 caratteri"
              />
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={isBusy || !isValidRoomCode(normalizedRoom)}
              >
                Entra
                <ArrowRight size={15} />
              </button>
            </div>
            {joinError && (
              <p className="inline-error" role="alert">
                {joinError}
              </p>
            )}
          </form>
        )}

        {cloudEnabled && otherRecentRooms.length > 0 && (
          <div className="card recent-card">
            <h3 className="recent-title">Stanze recenti</h3>
            <div className="recent-list">
              {otherRecentRooms.map((room) => (
                <div key={room.roomCode} className="recent-item">
                  <button
                    type="button"
                    className="recent-item-main"
                    onClick={() => onJoinRoom(room.roomCode)}
                    disabled={isBusy}
                  >
                    <span className="recent-item-name">{room.tribeName}</span>
                    <span className="recent-item-meta">
                      {room.roomCode} · Gen {room.currentGeneration} · {room.wordCount}{' '}
                      {room.wordCount === 1 ? 'parola' : 'parole'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm"
                    onClick={() => onForgetRecent(room.roomCode)}
                    title="Rimuovi dalle recenti"
                    aria-label={`Rimuovi ${room.tribeName} dalle recenti`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="start-footer-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            hidden
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
          >
            <Upload size={15} />
            Importa dizionario (.json)
          </button>
        </div>
      </div>
    </div>
  );
}
