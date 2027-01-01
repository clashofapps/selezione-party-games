import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Plus,
  QrCode,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { getGenerationInfo, getMaxGeneration } from '../constants';
import { GameState, PlayerEntry } from '../types';

interface TurnCardProps {
  game: GameState;
  activePlayer: PlayerEntry | null;
  leaderPlayer: PlayerEntry | null;
  myClientId: string;
  isMember: boolean;
  onlineClientIds: Set<string>;
  canAdvanceTurn: boolean;
  onAdvanceTurn: () => void;
  onSelectTurnPlayer: (clientId: string) => void;
  onChangeGeneration: (nextGen: number) => void;
  onAddWord: () => void;
  onOpenJoinAsPlayer: () => void;
  onOpenQr: () => void;
}

export function TurnCard({
  game,
  activePlayer,
  leaderPlayer,
  myClientId,
  isMember,
  onlineClientIds,
  canAdvanceTurn,
  onAdvanceTurn,
  onSelectTurnPlayer,
  onChangeGeneration,
  onAddWord,
  onOpenJoinAsPlayer,
  onOpenQr,
}: TurnCardProps) {
  const genInfo = getGenerationInfo(game.currentGeneration);
  const maxGen = getMaxGeneration(game.mode);
  const isMyTurn = Boolean(activePlayer && activePlayer.clientId === myClientId);

  return (
    <section
      className={`turn-card ${isMyTurn ? 'is-my-turn' : ''}`}
      aria-label="Turno e generazione attuale"
    >
      <div className="turn-card-top">
        <div className="turn-main">
          <div className="turn-eyebrow">
            <Sparkles size={13} />
            <span>{genInfo.title}</span>
          </div>
          <h2 className="turn-title">
            {isMyTurn ? (
              <>Tocca a te, {activePlayer?.nickname}!</>
            ) : activePlayer ? (
              <>Tocca a {activePlayer.nickname}</>
            ) : (
              <>Pronti a pescare</>
            )}
          </h2>
          <p className="turn-subtitle">
            Scegliete liberamente da quale mazzo offline pescare la carta. Aggiungete parole qui sotto se avete vinto o usato un bonus.
          </p>
        </div>

        <div className="turn-era-controls">
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            disabled={game.currentGeneration <= 0}
            onClick={() => onChangeGeneration(game.currentGeneration - 1)}
            aria-label="Era precedente"
            title="Era precedente"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="turn-era-label">
            Era {game.currentGeneration}/{maxGen}
          </span>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            disabled={game.currentGeneration >= maxGen}
            onClick={() => onChangeGeneration(game.currentGeneration + 1)}
            aria-label="Era successiva"
            title="Era successiva"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {game.players.length > 0 && (
        <div className="turn-strip" role="group" aria-label="Ordine turni">
          {game.players.map((player) => {
            const isCurrent = activePlayer?.clientId === player.clientId;
            const isCrown = leaderPlayer?.clientId === player.clientId;
            const isOnline = onlineClientIds.has(player.clientId);
            return (
              <button
                key={player.id}
                type="button"
                className={`turn-chip ${isCurrent ? 'active' : ''} ${
                  !isOnline ? 'is-offline' : ''
                }`}
                onClick={() => {
                  if (canAdvanceTurn) onSelectTurnPlayer(player.clientId);
                }}
                disabled={!canAdvanceTurn}
                title={
                  canAdvanceTurn
                    ? `Passa il turno a ${player.nickname}`
                    : player.nickname
                }
              >
                <span className={`presence-dot ${isOnline ? 'online' : 'offline'}`} />
                <span>{player.nickname}</span>
                {isCrown && <Crown size={12} className="turn-crown" />}
              </button>
            );
          })}
        </div>
      )}

      <div className="turn-actions">
        <button type="button" className="btn btn-primary" onClick={onAddWord}>
          <Plus size={16} />
          Aggiungi parola (vinto / bonus)
        </button>
        {canAdvanceTurn && game.players.length > 0 && (
          <button type="button" className="btn btn-sage" onClick={onAdvanceTurn}>
            Prossimo turno
            <ArrowRight size={16} />
          </button>
        )}
        {!isMember && (
          <button type="button" className="btn btn-secondary" onClick={onOpenJoinAsPlayer}>
            <UserPlus size={16} />
            Partecipa
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onOpenQr}
          title="Mostra QR code per aggiungere giocatori"
        >
          <QrCode size={16} />
          QR stanza
        </button>
      </div>
    </section>
  );
}
