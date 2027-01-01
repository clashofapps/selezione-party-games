import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  HelpCircle,
  Plus,
  Share2,
} from 'lucide-react';
import { getMaxGeneration } from '../constants';
import { GameState, SyncStatus } from '../types';

interface GameHeaderProps {
  game: GameState;
  syncStatus: SyncStatus;
  isLeader: boolean;
  showAddButton: boolean;
  onChangeGeneration: (nextGen: number) => void;
  onOpenAdd: () => void;
  onOpenData: () => void;
  onOpenHelp: () => void;
  onGoHome: () => void;
}

function getSyncLabel(status: SyncStatus, roomCode?: string): string {
  if (!roomCode) return 'Locale';
  if (status === 'live') return roomCode;
  if (status === 'syncing') return `${roomCode} · Sync`;
  if (status === 'connecting') return `${roomCode} · ...`;
  if (status === 'error') return `${roomCode} · Offline`;
  return roomCode;
}

export function GameHeader({
  game,
  syncStatus,
  isLeader,
  showAddButton,
  onChangeGeneration,
  onOpenAdd,
  onOpenData,
  onOpenHelp,
  onGoHome,
}: GameHeaderProps) {
  const maxGen = getMaxGeneration(game.mode);
  const syncLabel = getSyncLabel(syncStatus, game.roomCode);

  return (
    <header className="game-header">
      <div className="game-header-inner">
        <div className="header-brand">
          <button
            type="button"
            className="header-logo"
            onClick={onGoHome}
            title="Torna alla schermata iniziale"
            aria-label="Torna alla schermata iniziale"
          >
            <BookOpen size={19} strokeWidth={2.2} />
          </button>
          <div className="header-titles">
            <h1 className="header-tribe">{game.tribeName}</h1>
            <div className="header-stats">
              <span>
                {game.words.length} {game.words.length === 1 ? 'parola' : 'parole'}
              </span>
              <span>·</span>
              <button
                type="button"
                className={`sync-pill sync-pill-${game.roomCode ? syncStatus : 'offline'}`}
                onClick={onOpenData}
                title={
                  game.roomCode
                    ? 'Apri QR code, stanza e condivisione'
                    : 'Partita salvata solo in locale — clicca per condividere online'
                }
              >
                <span className="sync-dot" />
                {syncLabel}
              </button>
              {isLeader && (
                <span className="badge badge-leader" title="Sei il Capotribù">
                  <Crown size={11} />
                  Capotribù
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="gen-stepper" role="group" aria-label="Generazione attuale">
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            style={{ border: 'none', background: 'transparent' }}
            disabled={game.currentGeneration <= 0}
            onClick={() => onChangeGeneration(game.currentGeneration - 1)}
            aria-label="Generazione precedente"
          >
            <ChevronLeft size={17} />
          </button>
          <span className="gen-pill">
            Gen {game.currentGeneration}/{maxGen}
          </span>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            style={{ border: 'none', background: 'transparent' }}
            disabled={game.currentGeneration >= maxGen}
            onClick={() => onChangeGeneration(game.currentGeneration + 1)}
            aria-label="Generazione successiva"
          >
            <ChevronRight size={17} />
          </button>
        </div>

        <div className="header-actions">
          {showAddButton && (
            <button
              type="button"
              className="btn btn-primary btn-sm desktop-only"
              onClick={onOpenAdd}
            >
              <Plus size={16} />
              Nuova parola
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenHelp}
            title="Promemoria regole"
            aria-label="Promemoria regole"
          >
            <HelpCircle size={18} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenData}
            title={game.roomCode ? 'Condividi stanza, esporta e menu' : 'Salvataggio, esporta e menu'}
            aria-label={game.roomCode ? 'Condividi stanza, esporta e menu' : 'Salvataggio, esporta e menu'}
          >
            {game.roomCode ? <Share2 size={18} /> : <Download size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
