import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Crown, Plus, Search, Star, X } from 'lucide-react';
import { CATEGORY_META, getMaxGeneration } from './constants';
import { DataModal } from './components/DataModal';
import { GameHeader } from './components/GameHeader';
import { GenZeroBanner } from './components/GenZeroBanner';
import { HelpModal } from './components/HelpModal';
import { JoinRoomModal } from './components/JoinRoomModal';
import { LobbyView } from './components/LobbyView';
import { QrCodeCard } from './components/QrCodeCard';
import { StartScreen } from './components/StartScreen';
import { TurnCard } from './components/TurnCard';
import { WordDetailModal } from './components/WordDetailModal';
import { WordModal } from './components/WordModal';
import {
  exportGameAsJson,
  forgetRecentRoom,
  formatDictionaryAsText,
  getOrCreateClientId,
  loadRecentRooms,
  loadSavedGame,
  rememberRecentRoom,
  sanitizeGameState,
  saveGame,
  saveLastNickname,
} from './storage';
import {
  buildRoomShareUrl,
  claimCloudLeader,
  createCloudGame,
  deleteCloudWord,
  fetchCloudGameByCode,
  forceSetCloudLeader,
  getRoomCodeFromUrl,
  isSupabaseConfigured,
  joinCloudPlayer,
  leaveCloudPlayer,
  NicknameOnlineError,
  RealtimeSubscriptionHandle,
  setRoomCodeInUrl,
  sortPlayers,
  subscribeToCloudGame,
  updateCloudGameState,
  upsertCloudWord,
} from './supabase';
import {
  GameMode,
  GameState,
  PlayerEntry,
  SavedRoomSummary,
  SortMode,
  SyncStatus,
  WordCategory,
  WordEntry,
} from './types';
import {
  createId,
  createNewGame,
  filterAndSortWords,
  groupWords,
} from './utils';

type Screen = 'start' | 'game';

const LEADER_FAILOVER_GRACE_MS = 4000;

function mergeWord(words: WordEntry[], incoming: WordEntry): WordEntry[] {
  const idx = words.findIndex((w) => w.id === incoming.id);
  if (idx === -1) return [...words, incoming];
  const next = [...words];
  next[idx] = incoming;
  return next;
}

function mergePlayer(players: PlayerEntry[], incoming: PlayerEntry): PlayerEntry[] {
  const withoutConflicts = players.filter(
    (p) => p.id !== incoming.id && p.clientId !== incoming.clientId
  );
  return sortPlayers([...withoutConflicts, incoming]);
}

function getNextTurnClientId(
  players: PlayerEntry[],
  currentTurnClientId?: string
): string | null {
  const ordered = sortPlayers(players);
  if (ordered.length === 0) return null;
  if (!currentTurnClientId) return ordered[0].clientId;
  const idx = ordered.findIndex((p) => p.clientId === currentTurnClientId);
  if (idx === -1) return ordered[0].clientId;
  return ordered[(idx + 1) % ordered.length].clientId;
}

export default function App() {
  const myClientId = useMemo(() => getOrCreateClientId(), []);

  const [game, setGame] = useState<GameState | null>(() => loadSavedGame());
  const [recentRooms, setRecentRooms] = useState<SavedRoomSummary[]>(() =>
    loadRecentRooms()
  );
  const [screen, setScreen] = useState<Screen>('start');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [onlineClientIds, setOnlineClientIds] = useState<Set<string>>(() => new Set());
  const [isPresenceReady, setIsPresenceReady] = useState(false);

  const [isCloudBusy, setIsCloudBusy] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [joinModalError, setJoinModalError] = useState('');
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [leaderAlert, setLeaderAlert] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('pronunciation');
  const [genFilter, setGenFilter] = useState<number | 'all'>('all');

  const [wordModalState, setWordModalState] = useState<{
    open: boolean;
    editingWord?: WordEntry | null;
    initialMeaning?: string;
  }>({ open: false });
  const [detailWord, setDetailWord] = useState<WordEntry | null>(null);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const leaderAlertTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingWritesRef = useRef(0);
  const autoJoinAttemptedRef = useRef(false);
  const initialUrlRoomRef = useRef<string | null>(getRoomCodeFromUrl());
  const hasLeftInitialRoomRef = useRef(false);
  const subscriptionRef = useRef<RealtimeSubscriptionHandle | null>(null);
  const lastLeaderRef = useRef<{
    gameId: string;
    clientId?: string;
    nickname?: string;
  } | null>(null);
  const failoverInFlightRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const showLeaderAlert = useCallback((message: string) => {
    setLeaderAlert(message);
    if (leaderAlertTimerRef.current) {
      window.clearTimeout(leaderAlertTimerRef.current);
    }
    leaderAlertTimerRef.current = window.setTimeout(() => setLeaderAlert(null), 9000);
  }, []);

  const beginSync = useCallback(() => {
    pendingWritesRef.current += 1;
    setSyncStatus('syncing');
  }, []);

  const endSync = useCallback((failed = false) => {
    pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
    if (failed) {
      setSyncStatus('error');
    } else if (pendingWritesRef.current === 0) {
      setSyncStatus('live');
    }
  }, []);

  const myPlayer = useMemo(() => {
    if (!game) return null;
    return game.players.find((p) => p.clientId === myClientId) ?? null;
  }, [game, myClientId]);

  const leaderPlayer = useMemo(() => {
    if (!game?.leaderClientId) return null;
    return game.players.find((p) => p.clientId === game.leaderClientId) ?? null;
  }, [game]);

  const activeTurnPlayer = useMemo(() => {
    if (!game || game.players.length === 0) return null;
    if (game.currentTurnClientId) {
      const match = game.players.find((p) => p.clientId === game.currentTurnClientId);
      if (match) return match;
    }
    return game.players[0];
  }, [game]);

  const isCloudGame = Boolean(game?.roomCode && isSupabaseConfigured);
  const isLeader = Boolean(isCloudGame && myPlayer && game?.leaderClientId === myClientId);
  const isPureDisplay = Boolean(isCloudGame && !myPlayer);
  const isMyTurn = Boolean(activeTurnPlayer && activeTurnPlayer.clientId === myClientId);
  const canAdvanceTurn = !isCloudGame || isLeader || isMyTurn || isPureDisplay;
  const isLobbyPhase = Boolean(isCloudGame && game?.phase === 'lobby');

  // Keep localStorage cache & recent rooms updated
  useEffect(() => {
    saveGame(game);
    if (game?.roomCode) {
      setRecentRooms(rememberRecentRoom(game));
    }
  }, [game]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (leaderAlertTimerRef.current) window.clearTimeout(leaderAlertTimerRef.current);
    };
  }, []);

  // Sync URL query param (?room=XXXXXX) with active screen without wiping initial share link
  useEffect(() => {
    if (screen === 'game' && game?.roomCode) {
      hasLeftInitialRoomRef.current = true;
      setRoomCodeInUrl(game.roomCode);
    } else if (screen === 'start' && (hasLeftInitialRoomRef.current || !initialUrlRoomRef.current)) {
      setRoomCodeInUrl(null);
    }
  }, [screen, game?.roomCode]);

  const joinCloudRoom = useCallback(
    async (roomCode: string, silentIfMissing = false) => {
      if (!isSupabaseConfigured) return;
      setIsCloudBusy(true);
      setJoinError('');
      try {
        const loaded = await fetchCloudGameByCode(roomCode);
        if (!loaded) {
          const msg = `Nessuna stanza trovata con codice ${roomCode}.`;
          setJoinError(msg);
          if (silentIfMissing) {
            setRoomCodeInUrl(null);
          }
          showToast(msg);
          return;
        }
        setGame(loaded);
        setSearch('');
        setGenFilter('all');
        setSortMode('pronunciation');
        setLeaderAlert(null);
        setScreen('game');

        const alreadyMember = loaded.players.some((p) => p.clientId === myClientId);
        if (!alreadyMember) {
          setJoinModalOpen(true);
        } else {
          showToast(`Bentornato nella stanza ${loaded.roomCode}`);
        }
      } catch {
        const msg = 'Impossibile connettersi al cloud. Riprova tra poco.';
        setJoinError(msg);
        showToast(msg);
      } finally {
        setIsCloudBusy(false);
      }
    },
    [myClientId, showToast]
  );

  // Auto-join room from shared URL (?room=XXXXXX)
  useEffect(() => {
    if (autoJoinAttemptedRef.current || !isSupabaseConfigured) return;
    autoJoinAttemptedRef.current = true;
    const urlRoomCode = initialUrlRoomRef.current;
    if (urlRoomCode) {
      void joinCloudRoom(urlRoomCode, true);
    }
  }, [joinCloudRoom]);

  // Real-time Supabase subscription (games, words, players, presence)
  const activeCloudGameId = screen === 'game' && game?.roomCode ? game.id : null;

  useEffect(() => {
    if (!activeCloudGameId || !isSupabaseConfigured) {
      setSyncStatus('offline');
      setOnlineClientIds(new Set());
      setIsPresenceReady(false);
      subscriptionRef.current = null;
      return;
    }

    setIsPresenceReady(false);
    const handle = subscribeToCloudGame(activeCloudGameId, myClientId, {
      onGameUpdate: (patch) => {
        setGame((prev) => {
          if (!prev || prev.id !== activeCloudGameId) return prev;
          return {
            ...prev,
            tribeName: patch.tribeName,
            mode: patch.mode,
            phase: patch.phase,
            leaderClientId: patch.leaderClientId,
            currentTurnClientId: patch.currentTurnClientId,
            currentGeneration: patch.currentGeneration,
            updatedAt: patch.updatedAt,
          };
        });
      },
      onPlayerUpsert: (incoming) => {
        setGame((prev) => {
          if (!prev || prev.id !== activeCloudGameId) return prev;
          return {
            ...prev,
            players: mergePlayer(prev.players, incoming),
          };
        });
      },
      onPlayerDelete: (playerId, clientId) => {
        setGame((prev) => {
          if (!prev || prev.id !== activeCloudGameId) return prev;
          return {
            ...prev,
            players: prev.players.filter(
              (p) => p.id !== playerId && (!clientId || p.clientId !== clientId)
            ),
          };
        });
      },
      onWordUpsert: (incoming) => {
        setGame((prev) => {
          if (!prev || prev.id !== activeCloudGameId) return prev;
          return {
            ...prev,
            words: mergeWord(prev.words, incoming),
            updatedAt: Math.max(prev.updatedAt, incoming.updatedAt),
          };
        });
        setDetailWord((prev) => (prev && prev.id === incoming.id ? incoming : prev));
      },
      onWordDelete: (wordId) => {
        setGame((prev) => {
          if (!prev || prev.id !== activeCloudGameId) return prev;
          return {
            ...prev,
            words: prev.words.filter((w) => w.id !== wordId),
            updatedAt: Date.now(),
          };
        });
        setDetailWord((prev) => (prev && prev.id === wordId ? null : prev));
      },
      onPresenceSync: (online) => {
        setOnlineClientIds(online);
        setIsPresenceReady(true);
      },
      onStatusChange: (status) => {
        if (pendingWritesRef.current === 0 || status === 'error') {
          setSyncStatus(status);
        }
      },
    });

    subscriptionRef.current = handle;
    return () => {
      handle.unsubscribe();
      subscriptionRef.current = null;
      setOnlineClientIds(new Set());
      setIsPresenceReady(false);
    };
  }, [activeCloudGameId, myClientId]);

  // Track this device in Realtime Presence once joined as a player
  useEffect(() => {
    if (!activeCloudGameId || !subscriptionRef.current) return;
    void subscriptionRef.current.trackPlayer(myPlayer);
  }, [activeCloudGameId, myPlayer]);

  // Detect & announce Capotribù changes across all screens
  useEffect(() => {
    if (!game?.roomCode || screen !== 'game') {
      lastLeaderRef.current = null;
      return;
    }

    const currentLeaderId = game.leaderClientId;
    const currentLeaderNick = game.players.find(
      (p) => p.clientId === currentLeaderId
    )?.nickname;

    const prev = lastLeaderRef.current;
    if (!prev || prev.gameId !== game.id) {
      lastLeaderRef.current = {
        gameId: game.id,
        clientId: currentLeaderId,
        nickname: currentLeaderNick,
      };
      return;
    }

    if (prev.clientId !== currentLeaderId) {
      if (currentLeaderId && prev.clientId) {
        const oldName = prev.nickname || 'Il precedente Capotribù';
        const newName = currentLeaderNick || 'un altro giocatore';
        if (currentLeaderId === myClientId) {
          const msg = `Sei il nuovo Capotribù! ${oldName} si è disconnesso o è uscito.`;
          showLeaderAlert(msg);
          showToast('Ora sei il Capotribù!');
        } else {
          const msg = `Cambio Capotribù: ${oldName} non è più connesso. Ora guida la partita ${newName}!`;
          showLeaderAlert(msg);
          showToast(`Nuovo Capotribù: ${newName}`);
        }
      } else if (currentLeaderId && !prev.clientId && currentLeaderNick) {
        showToast(
          currentLeaderId === myClientId
            ? 'Sei il Capotribù della stanza!'
            : `${currentLeaderNick} è il Capotribù!`
        );
      }
    }

    lastLeaderRef.current = {
      gameId: game.id,
      clientId: currentLeaderId,
      nickname: currentLeaderNick ?? prev.nickname,
    };
  }, [game?.id, game?.roomCode, game?.leaderClientId, game?.players, screen, myClientId, showLeaderAlert, showToast]);

  // Deterministic Capotribù election & failover when leader disconnects
  useEffect(() => {
    if (!activeCloudGameId || !game || !myPlayer || !isPresenceReady) return;

    const currentLeaderId = game.leaderClientId ?? null;
    const onlinePlayers = sortPlayers(
      game.players.filter(
        (p) => onlineClientIds.has(p.clientId) || p.clientId === myClientId
      )
    );
    if (onlinePlayers.length === 0) return;

    // Leader is still online -> nothing to do
    if (
      currentLeaderId &&
      (onlineClientIds.has(currentLeaderId) || currentLeaderId === myClientId)
    ) {
      return;
    }

    // Only the earliest-joined online player attempts promotion (CAS prevents races)
    if (onlinePlayers[0].clientId !== myClientId) return;

    const delayMs = currentLeaderId === null ? 0 : LEADER_FAILOVER_GRACE_MS;
    const timer = window.setTimeout(() => {
      if (failoverInFlightRef.current) return;
      failoverInFlightRef.current = true;
      void claimCloudLeader(activeCloudGameId, myClientId, currentLeaderId)
        .then((claimed) => {
          if (claimed) {
            setGame((prev) =>
              prev && prev.id === activeCloudGameId
                ? { ...prev, leaderClientId: myClientId }
                : prev
            );
          }
        })
        .catch(() => {
          // Ignore transient network errors; next sync will retry
        })
        .finally(() => {
          failoverInFlightRef.current = false;
        });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [activeCloudGameId, game, myPlayer, myClientId, onlineClientIds, isPresenceReady]);

  const anyModalOpen =
    wordModalState.open ||
    Boolean(detailWord) ||
    dataModalOpen ||
    helpModalOpen ||
    joinModalOpen;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWordModalState({ open: false });
        setDetailWord(null);
        setDataModalOpen(false);
        setHelpModalOpen(false);
        if (joinModalOpen) setJoinModalOpen(false);
        return;
      }

      if (screen !== 'game' || anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && (!isLobbyPhase || isLeader)) {
        e.preventDefault();
        setWordModalState({ open: true });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, anyModalOpen, joinModalOpen, isLobbyPhase, isLeader]);

  const handleStartNew = async (tribeName: string, mode: GameMode) => {
    const draft = createNewGame(tribeName, mode);
    if (isSupabaseConfigured) {
      setIsCloudBusy(true);
      try {
        const cloudGame = await createCloudGame(draft.tribeName, draft.mode, [], 0, 'lobby');
        setGame(cloudGame);
        setSearch('');
        setGenFilter('all');
        setSortMode('pronunciation');
        setLeaderAlert(null);
        setScreen('game');
        showToast(`Stanza creata: ${cloudGame.roomCode}`);
        return;
      } catch {
        showToast('Cloud non raggiungibile: partita avviata in locale');
      } finally {
        setIsCloudBusy(false);
      }
    }

    setGame(draft);
    setSearch('');
    setGenFilter('all');
    setSortMode('pronunciation');
    setLeaderAlert(null);
    setScreen('game');
    showToast(`Partita iniziata: ${draft.tribeName}`);
  };

  const handleJoinAsPlayer = async (nickname: string) => {
    if (!game?.roomCode || !isSupabaseConfigured) return;
    setIsCloudBusy(true);
    setJoinModalError('');
    try {
      const { player, reclaimed, position, oldClientId } = await joinCloudPlayer(
        game.id,
        myClientId,
        nickname,
        onlineClientIds
      );
      saveLastNickname(player.nickname);
      const shouldClaimFirstLeader = !game.leaderClientId && game.players.length === 0;

      setGame((prev) => {
        if (!prev || prev.id !== game.id) return prev;
        // Replace reclaimed row cleanly (and remove any stale row of mine)
        const withoutMine = prev.players.filter(
          (p) => p.id !== player.id && p.clientId !== player.clientId
        );
        const nextPlayers = sortPlayers([...withoutMine, player]);
        return {
          ...prev,
          players: nextPlayers,
          currentTurnClientId:
            reclaimed && oldClientId && prev.currentTurnClientId === oldClientId
              ? player.clientId
              : prev.currentTurnClientId,
          leaderClientId: shouldClaimFirstLeader
            ? player.clientId
            : reclaimed && oldClientId && prev.leaderClientId === oldClientId
            ? player.clientId
            : prev.leaderClientId,
        };
      });
      setJoinModalOpen(false);
      await subscriptionRef.current?.trackPlayer(player);

      if (shouldClaimFirstLeader) {
        const claimed = await claimCloudLeader(game.id, player.clientId, null);
        if (claimed) {
          showToast(`Sei il Capotribù, ${player.nickname}!`);
          return;
        }
      }
      if (reclaimed) {
        showToast(`Bentornato ${player.nickname}! Ripreso il posto #${position}`);
      } else {
        showToast(`Sei entrato come ${player.nickname} (#${position})`);
      }
    } catch (err) {
      if (err instanceof NicknameOnlineError) {
        setJoinModalError(err.message);
      } else {
        setJoinModalError('Errore nell’ingresso alla stanza. Riprova.');
        showToast('Errore nell’ingresso alla stanza');
      }
    } finally {
      setIsCloudBusy(false);
    }
  };

  const handleResume = () => {
    if (!game) return;
    setScreen('game');
    if (game.roomCode && isSupabaseConfigured) {
      void fetchCloudGameByCode(game.roomCode)
        .then((latest) => {
          if (latest) {
            setGame(latest);
            if (!latest.players.some((p) => p.clientId === myClientId)) {
              setJoinModalOpen(true);
            }
          }
        })
        .catch(() => {
          setSyncStatus('error');
        });
    }
  };

  const handleForgetRecent = (roomCode: string) => {
    setRecentRooms(forgetRecentRoom(roomCode));
  };

  const handleChangeGeneration = async (nextGen: number) => {
    if (!game) return;
    const maxGen = getMaxGeneration(game.mode);
    const clamped = Math.max(0, Math.min(maxGen, nextGen));
    const prevGen = game.currentGeneration;
    setGame({
      ...game,
      currentGeneration: clamped,
      updatedAt: Date.now(),
    });
    showToast(`Era aggiornata: Generazione ${clamped}`);

    if (game.roomCode && isSupabaseConfigured) {
      beginSync();
      try {
        await updateCloudGameState(game.id, { currentGeneration: clamped });
        endSync(false);
      } catch {
        endSync(true);
        setGame((prev) =>
          prev && prev.id === game.id ? { ...prev, currentGeneration: prevGen } : prev
        );
        showToast('Errore di sincronizzazione: era non salvata');
      }
    }
  };

  const handleStartMatch = async () => {
    if (!game || !isCloudGame) return;
    const firstTurn = game.leaderClientId ?? game.players[0]?.clientId ?? null;
    const nextGen = game.currentGeneration === 0 ? 1 : game.currentGeneration;

    setGame({
      ...game,
      phase: 'playing',
      currentGeneration: nextGen,
      currentTurnClientId: firstTurn ?? undefined,
      updatedAt: Date.now(),
    });

    const firstNick = game.players.find((p) => p.clientId === firstTurn)?.nickname;
    showToast(
      firstNick
        ? `Partita avviata! Tocca a ${firstNick}`
        : 'Partita avviata!'
    );

    beginSync();
    try {
      await updateCloudGameState(game.id, {
        phase: 'playing',
        currentGeneration: nextGen,
        currentTurnClientId: firstTurn,
      });
      endSync(false);
    } catch {
      endSync(true);
      showToast('Errore nell’avvio della partita');
    }
  };

  const handleSetTurnPlayer = async (nextClientId: string) => {
    if (!game || !isCloudGame) return;
    const prevTurn = game.currentTurnClientId;
    const nextNick = game.players.find((p) => p.clientId === nextClientId)?.nickname;

    setGame((prev) =>
      prev && prev.id === game.id
        ? { ...prev, currentTurnClientId: nextClientId, updatedAt: Date.now() }
        : prev
    );
    if (nextNick) {
      showToast(`Tocca a ${nextNick}`);
    }

    beginSync();
    try {
      await updateCloudGameState(game.id, { currentTurnClientId: nextClientId });
      endSync(false);
    } catch {
      endSync(true);
      setGame((prev) =>
        prev && prev.id === game.id ? { ...prev, currentTurnClientId: prevTurn } : prev
      );
      showToast('Errore nel cambio turno');
    }
  };

  const handleAdvanceTurn = async () => {
    if (!game) return;
    const nextId = getNextTurnClientId(game.players, activeTurnPlayer?.clientId);
    if (!nextId) return;
    await handleSetTurnPlayer(nextId);
  };

  const handleSaveWord = (
    data: {
      pronunciation: string;
      meaning: string;
      generation: number;
      category?: WordCategory;
      note?: string;
      isCore?: boolean;
    },
    options: { keepOpen?: boolean; advanceTurn?: boolean } = {}
  ) => {
    if (!game) return;
    const now = Date.now();
    const editing = wordModalState.editingWord;
    const cloudGameId = game.roomCode && isSupabaseConfigured ? game.id : null;

    if (editing) {
      const updatedWord: WordEntry = { ...editing, ...data, updatedAt: now };
      const prevWords = game.words;
      setGame({
        ...game,
        words: prevWords.map((w) => (w.id === editing.id ? updatedWord : w)),
        updatedAt: now,
      });
      setWordModalState({ open: false });
      showToast(`Aggiornata «${data.pronunciation}»`);

      if (cloudGameId) {
        beginSync();
        void upsertCloudWord(cloudGameId, updatedWord)
          .then((saved) => {
            setGame((prev) =>
              prev && prev.id === cloudGameId
                ? { ...prev, words: mergeWord(prev.words, saved) }
                : prev
            );
            endSync(false);
          })
          .catch(() => {
            endSync(true);
            setGame((prev) =>
              prev && prev.id === cloudGameId ? { ...prev, words: prevWords } : prev
            );
            showToast('Errore nel salvataggio cloud: modifica annullata');
          });
      }
      return;
    }

    const newWord: WordEntry = {
      id: createId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    setGame((prev) =>
      prev
        ? {
            ...prev,
            words: [...prev.words, newWord],
            updatedAt: now,
          }
        : prev
    );
    showToast(`Aggiunta «${data.pronunciation}»`);

    if (!options.keepOpen) {
      setWordModalState({ open: false });
    }

    if (cloudGameId) {
      beginSync();
      void upsertCloudWord(cloudGameId, newWord)
        .then((saved) => {
          setGame((prev) =>
            prev && prev.id === cloudGameId
              ? { ...prev, words: mergeWord(prev.words, saved) }
              : prev
          );
          endSync(false);
        })
        .catch(() => {
          endSync(true);
          setGame((prev) =>
            prev && prev.id === cloudGameId
              ? { ...prev, words: prev.words.filter((w) => w.id !== newWord.id) }
              : prev
          );
          showToast('Errore nel salvataggio cloud: parola non sincronizzata');
        });
    }

    if (options.advanceTurn && game.players.length > 0 && isCloudGame) {
      void handleAdvanceTurn();
    }
  };

  const handleDeleteWord = (wordId: string) => {
    if (!game) return;
    const target = game.words.find((w) => w.id === wordId);
    const cloudGameId = game.roomCode && isSupabaseConfigured ? game.id : null;

    setGame((prev) =>
      prev
        ? {
            ...prev,
            words: prev.words.filter((w) => w.id !== wordId),
            updatedAt: Date.now(),
          }
        : prev
    );
    setDetailWord(null);
    if (target) {
      showToast(`Eliminata «${target.pronunciation}»`);
    }

    if (cloudGameId && target) {
      beginSync();
      void deleteCloudWord(wordId)
        .then(() => endSync(false))
        .catch(() => {
          endSync(true);
          setGame((prev) =>
            prev && prev.id === cloudGameId
              ? { ...prev, words: mergeWord(prev.words, target) }
              : prev
          );
          showToast('Errore cloud: parola ripristinata');
        });
    }
  };

  const handlePromoteToCloud = async () => {
    if (!game || game.roomCode || !isSupabaseConfigured) return;
    setIsCloudBusy(true);
    try {
      const cloudGame = await createCloudGame(
        game.tribeName,
        game.mode,
        game.words,
        game.currentGeneration,
        'lobby'
      );
      setGame(cloudGame);
      showToast(`Stanza creata: ${cloudGame.roomCode}`);
    } catch {
      showToast('Impossibile caricare la partita sul cloud');
    } finally {
      setIsCloudBusy(false);
    }
  };

  const handleCopyRoomCode = async () => {
    if (!game?.roomCode) return;
    try {
      await navigator.clipboard.writeText(game.roomCode);
      showToast(`Codice ${game.roomCode} copiato`);
    } catch {
      showToast('Impossibile copiare automaticamente');
    }
  };

  const handleCopyRoomLink = async () => {
    if (!game?.roomCode) return;
    try {
      await navigator.clipboard.writeText(buildRoomShareUrl(game.roomCode));
      showToast('Link stanza copiato negli appunti');
    } catch {
      showToast('Impossibile copiare automaticamente');
    }
  };

  const handleExportJson = () => {
    if (!game) return;
    exportGameAsJson(game);
    showToast('Backup JSON scaricato');
  };

  const handleCopyText = async () => {
    if (!game) return;
    const text = formatDictionaryAsText(game);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Dizionario copiato negli appunti');
    } catch {
      showToast('Impossibile copiare automaticamente');
    }
  };

  const handleImportJson = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = sanitizeGameState(JSON.parse(raw));
      if (!parsed) {
        showToast('File JSON non valido');
        return;
      }
      setGame({ ...parsed, roomCode: undefined, phase: 'playing', players: [] });
      setSearch('');
      setGenFilter('all');
      setDataModalOpen(false);
      setScreen('game');
      showToast(`Importata «${parsed.tribeName}» (${parsed.words.length} parole)`);
    } catch {
      showToast('Errore nella lettura del file');
    }
  };

  const handleResetGame = async () => {
    if (game?.roomCode && myPlayer && isSupabaseConfigured) {
      const remainingOnline = sortPlayers(
        game.players.filter(
          (p) => p.clientId !== myClientId && onlineClientIds.has(p.clientId)
        )
      );
      const remainingAny = sortPlayers(
        game.players.filter((p) => p.clientId !== myClientId)
      );

      try {
        if (isLeader) {
          await forceSetCloudLeader(game.id, remainingOnline[0]?.clientId ?? remainingAny[0]?.clientId ?? null);
        }
        if (game.currentTurnClientId === myClientId) {
          await updateCloudGameState(game.id, {
            currentTurnClientId: remainingAny[0]?.clientId ?? null,
          });
        }
        await leaveCloudPlayer(game.id, myClientId);
      } catch {
        // Proceed with local cleanup even if offline
      }
    }

    setGame(null);
    setDataModalOpen(false);
    setJoinModalOpen(false);
    setLeaderAlert(null);
    setSearch('');
    setGenFilter('all');
    setScreen('start');
    showToast(game?.roomCode ? 'Sei uscito dalla stanza' : 'Partita eliminata');
  };

  const filteredWords = useMemo(() => {
    if (!game) return [];
    return filterAndSortWords(game.words, search, genFilter, sortMode);
  }, [game, search, genFilter, sortMode]);

  const groups = useMemo(() => {
    return groupWords(filteredWords, sortMode);
  }, [filteredWords, sortMode]);

  const genCounts = useMemo(() => {
    const counts = new Map<number, number>();
    if (!game) return counts;
    for (const w of game.words) {
      counts.set(w.generation, (counts.get(w.generation) ?? 0) + 1);
    }
    return counts;
  }, [game]);

  const availableGenerations = useMemo(() => {
    if (!game) return [];
    const maxGen = getMaxGeneration(game.mode);
    return Array.from({ length: maxGen + 1 }, (_, i) => i).filter(
      (g) => g <= game.currentGeneration || (genCounts.get(g) ?? 0) > 0
    );
  }, [game, genCounts]);

  const showAlphaRail =
    (sortMode === 'pronunciation' || sortMode === 'meaning') && groups.length > 1;

  if (screen === 'start' || !game) {
    return (
      <>
        <StartScreen
          savedGame={game}
          recentRooms={recentRooms}
          cloudEnabled={isSupabaseConfigured}
          isBusy={isCloudBusy}
          joinError={joinError}
          onStartNew={handleStartNew}
          onJoinRoom={(code) => void joinCloudRoom(code)}
          onClearJoinError={() => setJoinError('')}
          onResume={handleResume}
          onForgetRecent={handleForgetRecent}
          onImportJson={handleImportJson}
        />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            <Check size={16} />
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="game-shell">
      <GameHeader
        game={game}
        syncStatus={syncStatus}
        isLeader={isLeader}
        showAddButton={!isLobbyPhase || isLeader}
        onChangeGeneration={(g) => void handleChangeGeneration(g)}
        onOpenAdd={() => setWordModalState({ open: true })}
        onOpenData={() => setDataModalOpen(true)}
        onOpenHelp={() => setHelpModalOpen(true)}
        onGoHome={() => setScreen('start')}
      />

      {leaderAlert && (
        <div className="leader-alert-wrap">
          <div className="leader-alert" role="alert">
            <Crown size={18} />
            <span>{leaderAlert}</span>
            <button
              type="button"
              className="leader-alert-close"
              onClick={() => setLeaderAlert(null)}
              aria-label="Chiudi avviso"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <main className="game-main">
        {isLobbyPhase ? (
          <LobbyView
            game={game}
            myClientId={myClientId}
            myPlayer={myPlayer}
            leaderPlayer={leaderPlayer}
            isLeader={isLeader}
            onlineClientIds={onlineClientIds}
            onCopyCode={() => void handleCopyRoomCode()}
            onCopyLink={() => void handleCopyRoomLink()}
            onOpenJoinAsPlayer={() => setJoinModalOpen(true)}
            onQuickAddMeaning={(meaning) =>
              setWordModalState({ open: true, initialMeaning: meaning })
            }
            onOpenAddWord={() => setWordModalState({ open: true })}
            onSelectWord={(word) => setDetailWord(word)}
            onStartMatch={() => void handleStartMatch()}
          />
        ) : (
          <>
            {isCloudGame && (
              <TurnCard
                game={game}
                activePlayer={activeTurnPlayer}
                leaderPlayer={leaderPlayer}
                myClientId={myClientId}
                isMember={Boolean(myPlayer)}
                onlineClientIds={onlineClientIds}
                canAdvanceTurn={canAdvanceTurn}
                onAdvanceTurn={() => void handleAdvanceTurn()}
                onSelectTurnPlayer={(id) => void handleSetTurnPlayer(id)}
                onChangeGeneration={(g) => void handleChangeGeneration(g)}
                onAddWord={() => setWordModalState({ open: true })}
                onOpenJoinAsPlayer={() => {
                  setJoinModalError('');
                  setJoinModalOpen(true);
                }}
                onOpenQr={() => setDataModalOpen(true)}
              />
            )}

            {game.currentGeneration === 0 && (
              <GenZeroBanner
                words={game.words}
                onQuickAddMeaning={(meaning) =>
                  setWordModalState({ open: true, initialMeaning: meaning })
                }
                onAdvanceGeneration={() => void handleChangeGeneration(1)}
              />
            )}

            <section className="toolbar" aria-label="Cerca e filtra parole">
              <div className="toolbar-row">
                <div className="search-box">
                  <Search size={17} className="search-icon" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    className="input search-input"
                    placeholder="Cerca pronuncia o significato..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Cerca parole"
                  />
                  {search && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearch('')}
                      aria-label="Pulisci ricerca"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="sort-control">
                  <select
                    className="select sort-select"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label="Ordina parole"
                  >
                    <option value="pronunciation">A → Z Pronuncia</option>
                    <option value="meaning">A → Z Significato</option>
                    <option value="newest">Più recenti</option>
                    <option value="generation">Per generazione</option>
                  </select>
                </div>
              </div>

              {availableGenerations.length > 1 && (
                <div className="filter-strip" role="group" aria-label="Filtra per generazione">
                  <button
                    type="button"
                    className={`chip-btn ${genFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setGenFilter('all')}
                  >
                    Tutte
                    <span className="chip-count">{game.words.length}</span>
                  </button>
                  {availableGenerations.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`chip-btn ${genFilter === g ? 'active' : ''}`}
                      onClick={() => setGenFilter(g)}
                    >
                      Gen {g}
                      <span className="chip-count">{genCounts.get(g) ?? 0}</span>
                    </button>
                  ))}
                </div>
              )}

              {showAlphaRail && (
                <nav className="alpha-rail" aria-label="Indice alfabetico rapido">
                  {groups.map((group) => (
                    <button
                      key={group.key}
                      type="button"
                      className="alpha-btn"
                      onClick={() => {
                        const el = document.getElementById(group.key);
                        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      {group.label}
                    </button>
                  ))}
                </nav>
              )}
            </section>

            {groups.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Plus size={24} />
                </div>
                <h2 className="empty-title">
                  {game.words.length === 0
                    ? 'Il dizionario è ancora vuoto'
                    : 'Nessuna parola trovata'}
                </h2>
                <p className="empty-text">
                  {game.words.length === 0
                    ? 'Iniziate a dare voce alla vostra tribù aggiungendo la prima parola inventata.'
                    : 'Prova a cambiare la ricerca o il filtro generazione.'}
                </p>
                {game.words.length === 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setWordModalState({ open: true })}
                  >
                    <Plus size={17} />
                    Aggiungi prima parola
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSearch('');
                      setGenFilter('all');
                    }}
                  >
                    Mostra tutte le parole
                  </button>
                )}
              </div>
            ) : (
              <div className="word-groups">
                {groups.map((group) => (
                  <section
                    key={group.key}
                    id={group.key}
                    className="word-group"
                    aria-label={group.label}
                  >
                    {sortMode !== 'newest' && (
                      <div className="word-group-header">
                        <span className="word-group-badge">{group.label}</span>
                        <div className="word-group-line" />
                        <span className="word-group-count">{group.words.length}</span>
                      </div>
                    )}

                    <div className="word-grid">
                      {group.words.map((word) => (
                        <button
                          key={word.id}
                          type="button"
                          className={`word-card ${word.isCore ? 'is-core' : ''}`}
                          onClick={() => setDetailWord(word)}
                        >
                          <div className="word-card-top">
                            <h3 className="word-pronunciation">{word.pronunciation}</h3>
                          </div>
                          <p className="word-meaning">{word.meaning}</p>
                          {word.note && (
                            <p className="word-note-preview">{word.note}</p>
                          )}
                          <div className="word-card-footer">
                            <span className="badge badge-gen">Gen {word.generation}</span>
                            {word.isCore && (
                              <span className="badge badge-core" title="Obbligatoria Gen 0">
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
                ))}
              </div>
            )}

            {isCloudGame && game.roomCode && (
              <section
                className="card playing-qr-footer"
                aria-label="QR code per aggiungere nuovi giocatori"
              >
                <div className="lobby-section-head">
                  <div className="lobby-section-title">
                    <span>Vuoi aggiungerti o rientrare?</span>
                  </div>
                  {!myPlayer && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setJoinModalError('');
                        setJoinModalOpen(true);
                      }}
                    >
                      Partecipa da questo dispositivo
                    </button>
                  )}
                </div>
                <QrCodeCard
                  roomCode={game.roomCode}
                  compact
                  onCopyCode={() => void handleCopyRoomCode()}
                  onCopyLink={() => void handleCopyRoomLink()}
                />
                <p className="field-hint" style={{ margin: 0 }}>
                  Usa lo stesso nickname se eri già in partita (riprendi il tuo posto) oppure uno nuovo per aggiungerti in fondo.
                </p>
              </section>
            )}
          </>
        )}
      </main>

      {(!isLobbyPhase || isLeader) && (
        <button
          type="button"
          className="fab"
          onClick={() => setWordModalState({ open: true })}
          aria-label="Aggiungi nuova parola"
        >
          <Plus size={20} strokeWidth={2.5} />
          Nuova parola
        </button>
      )}

      {joinModalOpen && game.roomCode && (
        <JoinRoomModal
          tribeName={game.tribeName}
          roomCode={game.roomCode}
          players={game.players}
          onlineClientIds={onlineClientIds}
          myClientId={myClientId}
          isBusy={isCloudBusy}
          errorMessage={joinModalError}
          canClose
          onJoin={(nick) => void handleJoinAsPlayer(nick)}
          onClearError={() => setJoinModalError('')}
          onClose={() => {
            setJoinModalError('');
            setJoinModalOpen(false);
          }}
        />
      )}

      {wordModalState.open && (
        <WordModal
          mode={game.mode}
          currentGeneration={game.currentGeneration}
          existingWords={game.words}
          editingWord={wordModalState.editingWord}
          initialMeaning={wordModalState.initialMeaning}
          canSaveAndAdvanceTurn={
            !isLobbyPhase && isCloudGame && game.players.length > 0 && canAdvanceTurn
          }
          onSave={handleSaveWord}
          onClose={() => setWordModalState({ open: false })}
        />
      )}

      {detailWord && (
        <WordDetailModal
          word={detailWord}
          onEdit={(w) => {
            setDetailWord(null);
            setWordModalState({ open: true, editingWord: w });
          }}
          onDelete={handleDeleteWord}
          onClose={() => setDetailWord(null)}
        />
      )}

      {dataModalOpen && (
        <DataModal
          game={game}
          cloudEnabled={isSupabaseConfigured}
          syncStatus={syncStatus}
          isPromoting={isCloudBusy}
          onCopyRoomCode={() => void handleCopyRoomCode()}
          onCopyRoomLink={() => void handleCopyRoomLink()}
          onPromoteToCloud={() => void handlePromoteToCloud()}
          onExportJson={handleExportJson}
          onCopyText={() => void handleCopyText()}
          onImportJson={handleImportJson}
          onGoHome={() => {
            setDataModalOpen(false);
            setScreen('start');
          }}
          onResetGame={() => void handleResetGame()}
          onClose={() => setDataModalOpen(false)}
        />
      )}

      {helpModalOpen && <HelpModal onClose={() => setHelpModalOpen(false)} />}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}
