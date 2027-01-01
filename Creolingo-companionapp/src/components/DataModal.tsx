import { ChangeEvent, useRef, useState } from 'react';
import {
  Cloud,
  Copy,
  Download,
  Home,
  Loader2,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { GameState, SyncStatus } from '../types';
import { QrCodeCard } from './QrCodeCard';

interface DataModalProps {
  game: GameState;
  cloudEnabled: boolean;
  syncStatus: SyncStatus;
  isPromoting: boolean;
  onCopyRoomCode: () => void;
  onCopyRoomLink: () => void;
  onPromoteToCloud: () => void;
  onExportJson: () => void;
  onCopyText: () => void;
  onImportJson: (file: File) => void;
  onGoHome: () => void;
  onResetGame: () => void;
  onClose: () => void;
}

export function DataModal({
  game,
  cloudEnabled,
  syncStatus,
  isPromoting,
  onCopyRoomCode,
  onCopyRoomLink,
  onPromoteToCloud,
  onExportJson,
  onCopyText,
  onImportJson,
  onGoHome,
  onResetGame,
  onClose,
}: DataModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="data-modal-title" className="modal-title">
            {game.roomCode ? 'Stanza e salvataggio' : 'Dizionario e partita'}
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

        <div className="modal-body">
          {game.roomCode ? (
            <div className="room-share-box">
              <div className="room-share-top" style={{ justifyContent: 'flex-end' }}>
                <span className={`sync-pill sync-pill-${syncStatus}`}>
                  <span className="sync-dot" />
                  {syncStatus === 'live'
                    ? 'In tempo reale'
                    : syncStatus === 'syncing'
                    ? 'Sincronizzo...'
                    : syncStatus === 'connecting'
                    ? 'Connessione...'
                    : 'Riconnessione'}
                </span>
              </div>
              <QrCodeCard
                roomCode={game.roomCode}
                compact
                onCopyCode={onCopyRoomCode}
                onCopyLink={onCopyRoomLink}
              />
            </div>
          ) : (
            cloudEnabled && (
              <div className="room-share-box room-share-local">
                <div className="room-share-top">
                  <div>
                    <span className="room-share-eyebrow">Partita locale</span>
                    <p className="room-share-desc" style={{ marginTop: 4 }}>
                      Questa partita è salvata solo su questo dispositivo. Puoi caricarla su Supabase per condividerla al volo con gli amici.
                    </p>
                  </div>
                </div>
                <div className="room-share-actions">
                  <button
                    type="button"
                    className="btn btn-sage btn-sm"
                    onClick={onPromoteToCloud}
                    disabled={isPromoting}
                  >
                    {isPromoting ? (
                      <>
                        <Loader2 size={15} className="spin" />
                        Creazione stanza...
                      </>
                    ) : (
                      <>
                        <Cloud size={15} />
                        Condividi online
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          )}

          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            Tribù <strong>{game.tribeName}</strong> · {game.words.length}{' '}
            {game.words.length === 1 ? 'parola' : 'parole'} · copia locale sempre salvata sul dispositivo.
          </p>

          <div className="action-list">
            <div className="action-row">
              <div className="action-row-info">
                <span className="action-row-title">Copia dizionario</span>
                <span className="action-row-desc">Elenco testuale ordinato per pronuncia</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onCopyText}>
                <Copy size={15} />
                Copia
              </button>
            </div>

            <div className="action-row">
              <div className="action-row-info">
                <span className="action-row-title">Esporta backup (.json)</span>
                <span className="action-row-desc">Salva o archivia la lingua in un file</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
                <Download size={15} />
                Esporta
              </button>
            </div>

            <div className="action-row">
              <div className="action-row-info">
                <span className="action-row-title">Importa partita (.json)</span>
                <span className="action-row-desc">Apre un backup in modalità locale</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                hidden
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} />
                Importa
              </button>
            </div>

            <div className="action-row">
              <div className="action-row-info">
                <span className="action-row-title">Schermata iniziale</span>
                <span className="action-row-desc">Cambia o crea un’altra stanza</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onGoHome}>
                <Home size={15} />
                Home
              </button>
            </div>

            <div className="action-row" style={{ borderColor: 'rgba(180, 54, 46, 0.25)' }}>
              <div className="action-row-info">
                <span className="action-row-title" style={{ color: 'var(--danger)' }}>
                  {game.roomCode ? 'Lascia questa stanza' : 'Elimina partita locale'}
                </span>
                <span className="action-row-desc">
                  {game.roomCode
                    ? 'Rimuove la copia da questo dispositivo (resta sul cloud)'
                    : 'Cancella tutte le parole salvate in locale'}
                </span>
              </div>
              {confirmReset ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={onResetGame}
                  >
                    Conferma
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={15} />
                  {game.roomCode ? 'Esci' : 'Azzera'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
