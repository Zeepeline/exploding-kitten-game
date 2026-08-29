import type PartySocket from 'partysocket';
import type { Card, CardType, ChatMessage, GameState } from '../types/game';
import { setupOnlineSocket } from './networkSync';
import type { TurnContext } from './turnManager';
import { initializeGameBoard, moveToNextPlayer } from './turnManager';

export interface LobbyContext {
  state: GameState;
  localPlayerId: string | null;
  roomId: string | null;
  socket: PartySocket | null;
  turnCtx: TurnContext;
  logAction: (msg: string) => void;
  triggerBotTurn: () => void;
  startBotChatter: () => void;
  checkBotInterruptions: () => void;
  resolvePendingAction: (actionData?: {
    playerId?: string;
    reorderedCards?: Card[];
    garbageCardId?: string;
    index?: number;
    keepCard?: boolean;
  }) => void;
  onNewSocket: (
    socket: PartySocket,
    roomId: string,
    localPlayerId: string
  ) => void;
  onNewChatMessage: (msg: ChatMessage) => void;
}

export function addPlayerToGame(
  name: string,
  isBot: boolean,
  ctx: LobbyContext
) {
  const { state, socket, localPlayerId } = ctx;
  if (state.status !== 'lobby') return;

  if (state.gameMode === 'online') {
    socket?.send(
      JSON.stringify({
        type: 'ADD_PLAYER',
        name,
        isBot,
        playerId: isBot
          ? Math.random().toString(36).substring(2, 9)
          : localPlayerId
      })
    );
    return;
  }

  state.players.push({
    id: Math.random().toString(36).substring(2, 9),
    name,
    hand: [],
    isAlive: true,
    isBot
  });
}

export function removePlayerFromGame(playerId: string, state: GameState) {
  if (state.status !== 'lobby') return;
  state.players = state.players.filter((p) => p.id !== playerId);
}

export function setGameModeInGame(
  mode: 'solo' | 'hotseat' | 'online',
  roomId: string | undefined,
  ctx: LobbyContext
) {
  const {
    state,
    onNewSocket,
    onNewChatMessage,
    resolvePendingAction,
    checkBotInterruptions,
    triggerBotTurn
  } = ctx;
  state.gameMode = mode;
  state.status = 'lobby';
  state.players = [];

  if (ctx.socket) {
    ctx.socket.close();
  }

  if (mode === 'online') {
    const finalRoomId =
      roomId || Math.random().toString(36).substring(2, 6).toUpperCase();

    let finalPlayerId = Math.random().toString(36).substring(2, 9);
    if (typeof window !== 'undefined') {
      const storedId = sessionStorage.getItem('localPlayerId');
      if (storedId) {
        finalPlayerId = storedId;
      } else {
        sessionStorage.setItem('localPlayerId', finalPlayerId);
      }
    }

    const socket = setupOnlineSocket(finalRoomId, (data) => {
      if (data.type === 'CHAT_MESSAGE') {
        onNewChatMessage({
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || ''),
          text: String(data.text || ''),
          timestamp: Number(data.timestamp || Date.now())
        });
        return;
      }

      if (data.type === 'SYNC' && data.state) {
        const wasPlaying = state.status === 'playing';
        const oldIndex = state.currentPlayerIndex;
        const oldInterruption = state.interruptionPending;

        Object.assign(state, data.state as GameState);

        const isPlaying = state.status === 'playing';
        const newIndex = state.currentPlayerIndex;

        if (isPlaying && state.players[0]?.id === finalPlayerId) {
          if (state.pendingAction?.type === 'GarbageCollection') {
            const pendingBotIds = state.pendingAction.pendingPlayerIds.filter(
              (pid: string) => {
                const p = state.players.find((x) => x.id === pid);
                return p?.isBot;
              }
            );

            if (pendingBotIds.length > 0) {
              pendingBotIds.forEach((botId: string) => {
                const botPlayer = state.players.find((p) => p.id === botId);
                if (botPlayer && botPlayer.hand.length > 0) {
                  const randomCardId =
                    botPlayer.hand[
                      Math.floor(Math.random() * botPlayer.hand.length)
                    ].id;
                  setTimeout(
                    () => {
                      resolvePendingAction({
                        playerId: botId,
                        garbageCardId: randomCardId
                      });
                    },
                    1000 + Math.random() * 1000
                  );
                }
              });
            }
          }

          if (state.interruptionPending) {
            checkBotInterruptions();
          }

          const currentP = state.players[state.currentPlayerIndex];
          if (currentP?.isBot) {
            const interruptionJustEnded =
              oldInterruption !== null && state.interruptionPending === null;
            if (!wasPlaying || oldIndex !== newIndex || interruptionJustEnded) {
              triggerBotTurn();
            }
          }
        }
      }
    });

    onNewSocket(socket, finalRoomId, finalPlayerId);
  }
}

export function startGameInGame(ctx: LobbyContext) {
  const { state, socket, logAction, startBotChatter } = ctx;
  if (state.players.length < 2) throw new Error('Butuh minimal 2 pemain');

  if (state.gameMode === 'online') {
    socket?.send(JSON.stringify({ type: 'START_GAME' }));
    return;
  }

  initializeGameBoard(state, logAction);
  startBotChatter();
}

export function debugSpawnCardInGame(
  playerId: string,
  cardType: CardType,
  state: GameState,
  logAction: (msg: string) => void
) {
  if (state.status !== 'playing') return;
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  const newCard: Card = {
    id: crypto.randomUUID(),
    type: cardType,
    name: cardType,
    description: 'Spawned from Dev Menu',
    isFaceUp: false
  };

  player.hand.push(newCard);
  logAction(`[DEV] Memanggil kartu ${cardType} ke tangan ${player.name}.`);
}

export function debugForceTurnInGame(
  playerId: string,
  state: GameState,
  logAction: (msg: string) => void,
  botTimeoutId: ReturnType<typeof setTimeout> | null
) {
  if (state.status !== 'playing') return;
  const targetIdx = state.players.findIndex((p) => p.id === playerId);
  if (targetIdx !== -1) {
    state.currentPlayerIndex = targetIdx;
    state.currentTurnRemaining = 1;
    state.interruptionPending = null;
    state.pendingAction = null;

    if (botTimeoutId) {
      clearTimeout(botTimeoutId);
    }

    logAction(
      `[DEV] Memaksa giliran berpindah ke ${state.players[targetIdx].name}.`
    );
  }
}

export function forceSkipTurnInGame(
  state: GameState,
  socket: PartySocket | null,
  turnCtx: TurnContext,
  logAction: (msg: string) => void,
  offlineTimer: ReturnType<typeof setTimeout> | null
) {
  logAction(`Developer Mode: Turn dipaksa lewati.`);
  if (state.gameMode === 'online') {
    socket?.send(JSON.stringify({ type: 'FORCE_SKIP_TURN' }));
  } else {
    state.pendingAction = null;
    state.interruptionPending = null;
    if (offlineTimer) clearTimeout(offlineTimer);
    state.currentTurnRemaining = 0;
    moveToNextPlayer(1, turnCtx);
  }
}

export function reorderPlayerHand(
  cardIds: string[],
  localPlayerId: string,
  state: GameState,
  socket: PartySocket | null
) {
  if (state.gameMode === 'online') {
    socket?.send(
      JSON.stringify({
        type: 'REORDER_HAND',
        playerId: localPlayerId,
        actionData: { newOrder: cardIds }
      })
    );
  } else {
    const p = state.players.find((p) => p.id === localPlayerId);
    if (p) {
      const newHand: Card[] = [];
      for (const id of cardIds) {
        const card = p.hand.find((c) => c.id === id);
        if (card) newHand.push(card);
      }
      for (const card of p.hand) {
        if (!newHand.find((c) => c.id === card.id)) {
          newHand.push(card);
        }
      }
      p.hand = newHand;
    }
  }
}
