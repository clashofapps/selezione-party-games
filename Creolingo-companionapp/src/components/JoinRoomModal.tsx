import { FormEvent, useEffect, useRef, useState } from 'react';
import { Crown, RotateCcw, Users, X } from 'lucide-react';
import { loadLastNickname } from '../storage';
import { PlayerEntry } from '../types';

interface JoinRoomModalProps {
  tribeName: string;
  roomCode: string;
  players: PlayerEntry[];
  onlineClientIds: Set<string>;
  myClientId: string;
  isBusy: boolean;
  errorMessage?: string;
  canClose?: boolean;
  onJoin: (nickname: string) => void;
  onClearError?: () => void;
  onClose?: () => void;
}

export function JoinRoomModal({
  tribeName,
  roomCode,
  players,
  onlineClientIds,
  myClientId,
  isBusy,
  errorMessage = '',
  canClose = false,
  onJoin,
  onClearError,
  onClose,
}: JoinRoomModalProps) {
  const [nickname, setNickname] = useState(() => loadLastNickname());
  const [localError, setLocalError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, []);

  const offlinePlayers = players.filter(
    (p) => !onlineClientIds.has(p.clientId) && p.clientId !== myClientId
  );

  const normalizedInput = nickname.trim().toLocaleLowerCase('it');
  const matchedExisting = normalizedInput
    ? players.find((p) => p.nickname.trim().toLocaleLowerCase('it') === normalizedInput)
    : undefined;
  const matchedPosition = matchedExisting
    ? players.findIndex((p) => p.id === matchedExisting.id) + 1
    : null;
  const isReclaimingOffline = Boolean(
    matchedExisting &&
      matchedExisting.clientId !== myClientId &&
      !onlineClientIds.has(matchedExisting.clientId)
  );
  const isMatchedOnlineOther = Boolean(
    matchedExisting &&
      matchedExisting.clientId !== myClientId &&
      onlineClientIds.has(matchedExisting.clientId)
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = nickname.trim();
    if (!clean) {
      setLocalError('Scegli un nickname per entrare nella tribù.');
      inputRef.current?.focus();
      return;
    }
    if (isMatchedOnlineOther) {
      setLocalError(
        `Il nickname «${matchedExisting?.nickname}» è già online. Scegline uno diverso.`
      );
      inputRef.current?.focus();
      return;
    }
    onJoin(clean);
  };

  const willBeFirstLeader = players.length === 0;
  const displayedError = localError || errorMessage;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-modal-title"
      onClick={(e) => {
        if (canClose && onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="join-modal-title" className="modal-title">
            Entra nella tribù
          </h2>
          {canClose && onClose && (
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={onClose}
              aria-label="Chiudi"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="join-room-summary">
              <div className="join-room-tribe">{tribeName}</div>
              <div className="join-room-badges">
                <span className="badge badge-gen">Stanza {roomCode}</span>
                <span className="badge">
                  <Users size={11} />
                  {players.length} {players.length === 1 ? 'giocatore' : 'giocatori'}
                </span>
              </div>
              {willBeFirstLeader && (
                <div className="leader-hint-box">
                  <Crown size={15} />
                  Sei il primo a entrare: diventerai il <strong>Capotribù</strong>!
                </div>
              )}
              {!willBeFirstLeader && offlinePlayers.length > 0 && (
                <div className="reclaim-box">
                  <span className="reclaim-label">
                    <RotateCcw size={13} />
                    Eri già in partita? Rientra al tuo posto:
                  </span>
                  <div className="reclaim-chips">
                    {offlinePlayers.map((p) => {
                      const pos = players.findIndex((x) => x.id === p.id) + 1;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className="chip-btn"
                          onClick={() => {
                            setNickname(p.nickname);
                            setLocalError('');
                            onClearError?.();
                          }}
                          disabled={isBusy}
                        >
                          #{pos} {p.nickname}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="player-nickname">
                Il tuo nickname
                <span className="field-hint">visibile a tutti</span>
              </label>
              <input
                ref={inputRef}
                id="player-nickname"
                type="text"
                className="input input-display"
                placeholder="es. Ciro, Giulia, Marco..."
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (localError) setLocalError('');
                  if (errorMessage) onClearError?.();
                }}
                maxLength={24}
                autoComplete="nickname"
                disabled={isBusy}
              />
              {isReclaimingOffline && matchedPosition && (
                <p className="reclaim-hint">
                  <RotateCcw size={13} />
                  Riprenderai il posto <strong>#{matchedPosition}</strong> di{' '}
                  <strong>{matchedExisting?.nickname}</strong>!
                </p>
              )}
              {isMatchedOnlineOther && (
                <p className="inline-error" role="status">
                  «{matchedExisting?.nickname}» è già online in questa stanza: scegli un altro nickname.
                </p>
              )}
              {!willBeFirstLeader && !matchedExisting && (
                <p className="field-hint" style={{ margin: 0 }}>
                  Un nuovo nickname ti aggiunge in fondo (#{players.length + 1}). Usa lo stesso nickname se ti eri disconnesso.
                </p>
              )}
              {displayedError && (
                <p className="inline-error" role="alert">
                  {displayedError}
                </p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            {canClose && onClose && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onClose}
                disabled={isBusy}
              >
                Solo schermo
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isBusy || isMatchedOnlineOther}
            >
              {isBusy
                ? 'Ingresso...'
                : isReclaimingOffline
                ? `Riprendi posto #${matchedPosition}`
                : 'Entra nella stanza'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
