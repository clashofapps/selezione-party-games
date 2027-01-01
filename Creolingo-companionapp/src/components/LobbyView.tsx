import { Crown, Play, Plus, Star, UserPlus, Users } from 'lucide-react';
import { CATEGORY_META, GEN_ZERO_TARGET, MANDATORY_GEN_ZERO_MEANINGS } from '../constants';
import { GameState, PlayerEntry, WordEntry } from '../types';
import { normalizeText } from '../utils';
import { QrCodeCard } from './QrCodeCard';
import { GenZeroBanner } from './GenZeroBanner';

interface LobbyViewProps {
  game: GameState;
  myClientId: string;
  myPlayer: PlayerEntry | null;
  leaderPlayer: PlayerEntry | null;
  isLeader: boolean;
  onlineClientIds: Set<string>;
  onCopyCode: () => void;
  onCopyLink: () => void;
  onOpenJoinAsPlayer: () => void;
  onQuickAddMeaning: (meaning: string) => void;
  onOpenAddWord: () => void;
  onSelectWord: (word: WordEntry) => void;
  onStartMatch: () => void;
}

export function LobbyView({
  game,
  myClientId,
  myPlayer,
  leaderPlayer,
  isLeader,
  onlineClientIds,
  onCopyCode,
  onCopyLink,
  onOpenJoinAsPlayer,
  onQuickAddMeaning,
  onOpenAddWord,
  onSelectWord,
  onStartMatch,
}: LobbyViewProps) {
  const genZeroCount = game.words.filter((w) => w.generation === 0).length;
  const allMandatoryDone = MANDATORY_GEN_ZERO_MEANINGS.every((m) =>
    game.words.some((w) => normalizeText(w.meaning) === normalizeText(m))
  );
  const canStart = isLeader && game.players.length >= 1;

  return (
    <div className="lobby-shell">
      <div className="lobby-grid">
        {game.roomCode && (
          <section className="card lobby-qr-card" aria-label="QR code per unirsi">
            <QrCodeCard
              roomCode={game.roomCode}
              onCopyCode={onCopyCode}
              onCopyLink={onCopyLink}
            />
          </section>
        )}

        <section className="card lobby-players-card" aria-label="Giocatori connessi">
          <div className="lobby-section-head">
            <div className="lobby-section-title">
              <Users size={18} />
              <span>Giocatori in stanza ({game.players.length})</span>
            </div>
            {!myPlayer && game.roomCode && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onOpenJoinAsPlayer}
              >
                <UserPlus size={15} />
                Partecipa
              </button>
            )}
          </div>

          {game.players.length === 0 ? (
            <div className="lobby-empty-players">
              <Crown size={22} />
              <p>
                In attesa del primo giocatore: chi scansiona per primo il QR code e sceglie un nickname diventa il <strong>Capotribù</strong>!
              </p>
            </div>
          ) : (
            <ul className="player-list">
              {game.players.map((player, idx) => {
                const isOnline = onlineClientIds.has(player.clientId);
                const isCrown = leaderPlayer?.clientId === player.clientId;
                const isMe = player.clientId === myClientId;
                return (
                  <li
                    key={player.id}
                    className={`player-row ${isCrown ? 'is-leader' : ''} ${
                      !isOnline ? 'is-offline' : ''
                    }`}
                  >
                    <span className="player-order">#{idx + 1}</span>
                    <span
                      className={`presence-dot ${isOnline ? 'online' : 'offline'}`}
                      title={isOnline ? 'Online' : 'Disconnesso'}
                    />
                    <span className="player-name">
                      {player.nickname}
                      {isMe && <span className="player-me-tag">tu</span>}
                    </span>
                    {isCrown && (
                      <span className="badge badge-leader">
                        <Crown size={12} />
                        Capotribù
                      </span>
                    )}
                    {!isOnline && <span className="badge">Offline</span>}
                  </li>
                );
              })}
            </ul>
          )}

          {leaderPlayer && !isLeader && (
            <p className="lobby-waiting-note">
              In attesa che il Capotribù <strong>{leaderPlayer.nickname}</strong> scelga le parole iniziali e avvii la partita.
            </p>
          )}
          {leaderPlayer && isLeader && (
            <p className="lobby-waiting-note lobby-leader-note">
              <Crown size={14} />
              Sei il <strong>Capotribù</strong>: scegli le parole della Generazione 0 dal tuo telefono e poi avvia il gioco!
            </p>
          )}
        </section>
      </div>

      {isLeader ? (
        <>
          <GenZeroBanner
            words={game.words}
            onQuickAddMeaning={onQuickAddMeaning}
            onAdvanceGeneration={onStartMatch}
            hideAction
          />
          <div className="lobby-start-bar">
            <div className="lobby-start-info">
              <strong>
                {genZeroCount} / {GEN_ZERO_TARGET} parole di base
              </strong>
              <span>
                {allMandatoryDone
                  ? 'Le 4 parole obbligatorie sono pronte.'
                  : 'Consigliate le 4 parole obbligatorie (Sì, No, Io, Sapere), ma puoi avviare quando vuoi.'}
              </span>
            </div>
            <div className="lobby-start-buttons">
              <button type="button" className="btn btn-secondary" onClick={onOpenAddWord}>
                <Plus size={16} />
                Aggiungi parola
              </button>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={!canStart}
                onClick={onStartMatch}
              >
                <Play size={18} />
                Avvia partita
              </button>
            </div>
          </div>
        </>
      ) : (
        <section className="card lobby-preview-card">
          <div className="lobby-section-head">
            <div className="lobby-section-title">
              <span>Parole scelte finora ({game.words.length})</span>
            </div>
          </div>
          {game.words.length === 0 ? (
            <p className="lobby-waiting-note" style={{ margin: 0 }}>
              Appena il Capotribù aggiunge una parola della Generazione 0 la vedrai comparire qui in tempo reale.
            </p>
          ) : (
            <div className="word-grid">
              {game.words.map((word) => (
                <button
                  key={word.id}
                  type="button"
                  className={`word-card ${word.isCore ? 'is-core' : ''}`}
                  onClick={() => onSelectWord(word)}
                >
                  <h3 className="word-pronunciation">{word.pronunciation}</h3>
                  <p className="word-meaning">{word.meaning}</p>
                  <div className="word-card-footer">
                    <span className="badge badge-gen">Gen {word.generation}</span>
                    {word.isCore && (
                      <span className="badge badge-core">
                        <Star size={10} />
                        Chiave
                      </span>
                    )}
                    {word.category && (
                      <span className={`badge ${CATEGORY_META[word.category].colorClass}`}>
                        {CATEGORY_META[word.category].label}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {isLeader && game.words.length > 0 && (
        <section className="card lobby-preview-card">
          <div className="lobby-section-head">
            <div className="lobby-section-title">
              <span>Dizionario iniziale ({game.words.length})</span>
            </div>
          </div>
          <div className="word-grid">
            {game.words.map((word) => (
              <button
                key={word.id}
                type="button"
                className={`word-card ${word.isCore ? 'is-core' : ''}`}
                onClick={() => onSelectWord(word)}
              >
                <h3 className="word-pronunciation">{word.pronunciation}</h3>
                <p className="word-meaning">{word.meaning}</p>
                <div className="word-card-footer">
                  <span className="badge badge-gen">Gen {word.generation}</span>
                  {word.isCore && (
                    <span className="badge badge-core">
                      <Star size={10} />
                      Chiave
                    </span>
                  )}
                  {word.category && (
                    <span className={`badge ${CATEGORY_META[word.category].colorClass}`}>
                      {CATEGORY_META[word.category].label}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
