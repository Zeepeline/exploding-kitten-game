import PartySocket from 'partysocket';
import { SvelteSet } from 'svelte/reactivity';
import {
  BOT_CHATTER_MESSAGES,
  checkBotNopeInterruption,
  executeBotTurn
} from '../logic/botAi';
import { handleDrawCard, stealRandomCard } from '../logic/cardActions';
import { executeCardEffect } from '../logic/cardEffects';
import { sendOnlineChatMessage, sendPlayerEmote } from '../logic/chatEmotes';
import {
  addPlayerToGame,
  debugForceTurnInGame,
  debugSpawnCardInGame,
  forceSkipTurnInGame,
  removePlayerFromGame,
  reorderPlayerHand,
  setGameModeInGame,
  startGameInGame
} from '../logic/lobbyManager';
import {
  resolveDefuse as resolveDefuseHelper,
  resolvePendingAction as resolvePendingActionHelper
} from '../logic/pendingActions';
import { convertToStoryMessage } from '../logic/storyLogger';
import {
  checkExplodingKittens,
  checkWinCondition,
  endCurrentTurn,
  handleExplosion,
  moveToNextPlayer
} from '../logic/turnManager';
import type {
  Card,
  CardType,
  ChatMessage,
  GameState,
  Player
} from '../types/game';

export class GameStore {
  socket: PartySocket | null = null;
  localPlayerId: string | null = null;
  roomId: string | null = null;
  private botNopedHistory: SvelteSet<string> = new SvelteSet();
  private offlineInterruptionTimer: ReturnType<typeof setTimeout> | null = null;
  private botTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private chatterInterval: ReturnType<typeof setInterval> | null = null;
  private logCounter = 0;

  chatMessages = $state<ChatMessage[]>([]);

  state = $state<GameState>({
    deck: [],
    discardPile: [],
    players: [],
    currentPlayerIndex: 0,
    currentTurnRemaining: 1,
    status: 'menu',
    gameMode: null,
    winner: null,
    pendingAction: null,
    lastDrawnCard: null,
    actionLog: null,
    actionHistory: [],
    playDirection: 1,
    interruptionPending: null,
    deadPlayerIds: [],
    isDevMode: true
  });

  logAction(message: string) {
    this.logCounter++;
    const log = {
      message: convertToStoryMessage(message),
      timestamp: Date.now(),
      id: this.logCounter
    };
    this.state.actionLog = log;
    this.state.actionHistory = [...this.state.actionHistory, log];
  }

  private get turnCtx() {
    return {
      state: this.state,
      logAction: (msg: string) => this.logAction(msg),
      triggerBotTurn: () => this.triggerBotTurn(),
      sendEmote: (pid: string, text: string) => this.sendEmote(pid, text)
    };
  }

  private get pendingCtx() {
    return {
      state: this.state,
      localPlayerId: this.localPlayerId,
      logAction: (msg: string) => this.logAction(msg),
      triggerBotTurn: () => this.triggerBotTurn(),
      socket: this.socket,
      turnCtx: this.turnCtx
    };
  }

  private get lobbyCtx() {
    return {
      state: this.state,
      localPlayerId: this.localPlayerId,
      roomId: this.roomId,
      socket: this.socket,
      turnCtx: this.turnCtx,
      logAction: (msg: string) => this.logAction(msg),
      triggerBotTurn: () => this.triggerBotTurn(),
      startBotChatter: () => this.startBotChatter(),
      checkBotInterruptions: () => this.checkBotInterruptions(),
      resolvePendingAction: (
        data?: Parameters<GameStore['resolvePendingAction']>[0]
      ) => this.resolvePendingAction(data),
      onNewSocket: (sock: PartySocket, rid: string, pid: string) => {
        this.socket = sock;
        this.roomId = rid;
        this.localPlayerId = pid;
      },
      onNewChatMessage: (msg: ChatMessage) => {
        this.chatMessages.push(msg);
        if (this.chatMessages.length > 50) this.chatMessages.shift();
      }
    };
  }

  // Lobby Methods
  addPlayer(name: string, isBot: boolean = false) {
    addPlayerToGame(name, isBot, this.lobbyCtx);
  }

  removePlayer(playerId: string) {
    removePlayerFromGame(playerId, this.state);
  }

  setGameMode(mode: 'solo' | 'hotseat' | 'online', roomId?: string) {
    setGameModeInGame(mode, roomId, this.lobbyCtx);
  }

  startGame() {
    startGameInGame(this.lobbyCtx);
  }

  // Getters
  get currentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex];
  }

  get localPlayer() {
    if (this.state.gameMode === 'online' && this.localPlayerId) {
      return (
        this.state.players.find((p) => p.id === this.localPlayerId) ||
        this.currentPlayer
      );
    }
    if (this.state.gameMode === 'solo') {
      return this.state.players.find((p) => !p.isBot) || this.currentPlayer;
    }
    return this.currentPlayer;
  }

  // Gameplay
  drawCard(playerId: string) {
    if (this.state.status !== 'playing') return;
    if (this.state.players[this.state.currentPlayerIndex]?.id !== playerId)
      return;
    if (this.state.interruptionPending) return;

    if (this.state.gameMode === 'online') {
      this.socket?.send(JSON.stringify({ type: 'DRAW_CARD', playerId }));
      return;
    }

    handleDrawCard(playerId, {
      state: this.state,
      localPlayerId: this.localPlayerId,
      turnCtx: this.turnCtx,
      logAction: (msg) => this.logAction(msg),
      checkBotInterruptions: () => this.checkBotInterruptions(),
      resolveInterruptionOffline: () => this.resolveInterruptionOffline()
    });
  }

  playCards(playerId: string, cardIds: string[], targetId?: string) {
    if (this.state.status !== 'playing') return;

    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const cardsToPlay: Card[] = [];
    for (const cid of cardIds) {
      const idx = player.hand.findIndex((c) => c.id === cid);
      if (idx !== -1) cardsToPlay.push(player.hand[idx]);
    }

    if (cardsToPlay.length !== cardIds.length || cardsToPlay.length === 0)
      return;

    let typeToPlay = cardsToPlay[0].type;
    if (typeToPlay === 'Clone') {
      const topDiscard =
        this.state.discardPile[this.state.discardPile.length - 1];
      if (topDiscard) typeToPlay = topDiscard.type;
    }

    if (typeToPlay === 'Nope') {
      if (
        !this.state.interruptionPending &&
        this.state.pendingAction?.type !== 'GarbageCollection'
      )
        return;
    } else {
      if (this.state.players[this.state.currentPlayerIndex]?.id !== playerId)
        return;
      if (this.state.pendingAction) return;
    }

    if (this.state.gameMode === 'online') {
      this.socket?.send(
        JSON.stringify({ type: 'PLAY_CARDS', playerId, cardIds, targetId })
      );
      return;
    }

    if (typeToPlay === 'Nope') {
      if (this.state.pendingAction?.type === 'GarbageCollection') {
        // Langsung gagalkan Garbage Collection
        this.removeCardsFromHandAndDiscard(player, cardsToPlay);
        this.state.pendingAction = null;
        this.logAction(
          `${player.name} menggunakan NOPE! Efek Garbage Collection DIBATALKAN!`
        );
        if (this.state.status === 'playing' && this.currentPlayer.isBot) {
          this.triggerBotTurn();
        }
        return;
      }

      this.removeCardsFromHandAndDiscard(player, cardsToPlay);
      this.state.interruptionPending!.nopeCount++;
      this.state.interruptionPending!.timeoutAt = Date.now() + 5000;

      if (this.offlineInterruptionTimer)
        clearTimeout(this.offlineInterruptionTimer);
      this.offlineInterruptionTimer = setTimeout(
        () => this.resolveInterruptionOffline(),
        5000
      );
      this.checkBotInterruptions();
      return;
    }

    this.removeCardsFromHandAndDiscard(player, cardsToPlay);

    this.state.interruptionPending = {
      cardIds,
      playerId,
      targetId,
      nopeCount: 0,
      timeoutAt: Date.now() + 5000
    };

    if (this.offlineInterruptionTimer)
      clearTimeout(this.offlineInterruptionTimer);
    this.offlineInterruptionTimer = setTimeout(
      () => this.resolveInterruptionOffline(),
      5000
    );
    this.checkBotInterruptions();
  }

  private checkBotInterruptions() {
    checkBotNopeInterruption(
      {
        state: this.state,
        localPlayerId: this.localPlayerId,
        drawCard: (pid) => this.drawCard(pid),
        playCards: (pid, cids, tid) => this.playCards(pid, cids, tid),
        resolvePendingAction: (data) => this.resolvePendingAction(data),
        sendEmote: (pid, text) => this.sendEmote(pid, text)
      },
      this.botNopedHistory
    );
  }

  private removeCardsFromHandAndDiscard(player: Player, cardsToPlay: Card[]) {
    for (const card of cardsToPlay) {
      const idx = player.hand.findIndex((c) => c.id === card.id);
      player.hand.splice(idx, 1);
      this.state.discardPile.push(card);
    }
    checkExplodingKittens(player, this.turnCtx);
  }

  private resolveInterruptionOffline() {
    if (!this.state.interruptionPending) return;

    const { cardIds, playerId, targetId, nopeCount } =
      this.state.interruptionPending;
    this.state.interruptionPending = null;

    if (nopeCount % 2 !== 0) {
      this.logAction('Aksi DIBATALKAN (NOPED)!');
      if (this.state.status === 'playing' && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    if (cardIds.length === 2) {
      this.logAction(`${player.name} memainkan 2 Kartu Kucing (Pair)!`);
      if (player.isBot) {
        // Bot otomatis memilih target lawan dan mengambil 1 kartu secara acak
        const validOpponents = this.state.players.filter(
          (p) => p.isAlive && p.id !== playerId && p.hand.length > 0
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          stealRandomCard(
            playerId,
            chosen.id,
            this.state,
            (msg) => this.logAction(msg),
            (pid, txt) => this.sendEmote(pid, txt),
            this.turnCtx
          );
        }
      } else {
        // Pemain manusia memilih target dan memilih kartu tertutup
        this.state.pendingAction = {
          type: 'SelectPairTarget',
          playerId: player.id,
          targetId: '',
          cardIds: cardIds
        };
      }
      if (this.state.status === 'playing' && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    if (cardIds.length === 3) {
      this.logAction(
        `${player.name} memainkan 3 Kartu Kucing (Special Combo)!`
      );
      if (player.isBot) {
        // Bot otomatis mengambil kartu acak dari lawan
        const validOpponents = this.state.players.filter(
          (p) => p.isAlive && p.id !== playerId && p.hand.length > 0
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          stealRandomCard(
            playerId,
            chosen.id,
            this.state,
            (msg) => this.logAction(msg),
            (pid, txt) => this.sendEmote(pid, txt),
            this.turnCtx
          );
        }
      } else {
        // Pemain manusia memilih target dan memilih kartu secara TERBUKA
        this.state.pendingAction = {
          type: 'SelectThreeCardTarget',
          playerId: player.id,
          targetId: '',
          cardIds: cardIds
        };
      }
      if (this.state.status === 'playing' && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    if (cardIds.length === 5) {
      this.logAction(
        `${player.name} memainkan 5 Kartu Berbeda (5 Distinct Cards Combo)!`
      );
      if (player.isBot) {
        const nonExplodingDiscard = this.state.discardPile.filter(
          (c) => !['ExplodingKitten', 'ImplodingKitten'].includes(c.type)
        );
        if (nonExplodingDiscard.length > 0) {
          const chosenCard =
            nonExplodingDiscard[
              Math.floor(Math.random() * nonExplodingDiscard.length)
            ];
          const dIdx = this.state.discardPile.findIndex(
            (c) => c.id === chosenCard.id
          );
          if (dIdx !== -1) {
            const [recovered] = this.state.discardPile.splice(dIdx, 1);
            player.hand.push(recovered);
            this.logAction(
              `${player.name} mengambil kembali ${recovered.name} dari Tumpukan Buang!`
            );
          }
        }
      } else {
        this.state.pendingAction = {
          type: 'SelectFiveCardTarget',
          playerId: player.id,
          cardIds: cardIds
        };
      }
      if (this.state.status === 'playing' && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    let card = this.state.discardPile.find((c) => c.id === cardIds[0]);
    if (!card) {
      if (this.state.status === 'playing' && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    if (card.type === 'Clone') {
      const prevCard =
        this.state.discardPile[this.state.discardPile.length - 2];
      if (prevCard) {
        this.logAction(
          `${player.name} menggunakan Clone untuk meniru aksi ${prevCard.type}!`
        );
        card = { ...card, type: prevCard.type };
      } else {
        this.logAction(`Clone gagal karena tidak ada kartu di bawahnya.`);
        if (this.state.status === 'playing' && this.currentPlayer.isBot) {
          this.triggerBotTurn();
        }
        return;
      }
    }

    executeCardEffect(card, playerId, targetId, {
      state: this.state,
      currentPlayer: this.currentPlayer,
      logAction: (msg) => this.logAction(msg),
      moveToNextPlayer: (turns) => moveToNextPlayer(turns, this.turnCtx),
      endCurrentTurn: () => endCurrentTurn(this.turnCtx),
      checkWinCondition: () => checkWinCondition(this.state),
      triggerBotTurn: () => this.triggerBotTurn(),
      handleExplosion: (p, k) => handleExplosion(p, k, this.turnCtx),
      stealRandomCard: (pid, tid) =>
        stealRandomCard(
          pid,
          tid,
          this.state,
          (msg) => this.logAction(msg),
          (p, txt) => this.sendEmote(p, txt),
          this.turnCtx
        ),
      sendEmote: (pid, text) => this.sendEmote(pid, text),
      resolvePendingAction: (data) => this.resolvePendingAction(data)
    });
  }

  resolvePendingAction(actionData?: {
    playerId?: string;
    reorderedCards?: Card[];
    garbageCardId?: string;
    index?: number;
    keepCard?: boolean;
  }) {
    resolvePendingActionHelper(actionData, this.pendingCtx);
  }

  resolveDefuse(index: number) {
    resolveDefuseHelper(index, this.pendingCtx);
  }

  forceSkipTurn() {
    forceSkipTurnInGame(
      this.state,
      this.socket,
      this.turnCtx,
      (msg) => this.logAction(msg),
      this.offlineInterruptionTimer
    );
  }

  reorderHand(cardIds: string[]) {
    reorderPlayerHand(cardIds, this.localPlayer.id, this.state, this.socket);
  }

  // Chatter & Emotes
  startBotChatter() {
    this.stopBotChatter();
    this.chatterInterval = setInterval(() => {
      if (this.state.status !== 'playing') {
        this.stopBotChatter();
        return;
      }
      const aliveBots = this.state.players.filter((p) => p.isAlive && p.isBot);
      if (aliveBots.length === 0) return;

      if (Math.random() < 0.3) {
        const randomBot =
          aliveBots[Math.floor(Math.random() * aliveBots.length)];
        if (!randomBot.activeEmote) {
          const randomMsg =
            BOT_CHATTER_MESSAGES[
              Math.floor(Math.random() * BOT_CHATTER_MESSAGES.length)
            ];
          this.sendEmote(randomBot.id, randomMsg);
        }
      }
    }, 8000);
  }

  stopBotChatter() {
    if (this.chatterInterval) {
      clearInterval(this.chatterInterval);
      this.chatterInterval = null;
    }
  }

  sendEmote(playerId: string, text: string) {
    sendPlayerEmote(playerId, text, {
      state: this.state,
      socket: this.socket
    });
  }

  sendChatMessage(text: string) {
    sendOnlineChatMessage(
      text,
      this.localPlayerId,
      this.state,
      this.socket,
      this.chatMessages,
      (pid, txt) => this.sendEmote(pid, txt)
    );
  }

  // Dev Tools
  debugSpawnCard(playerId: string, cardType: CardType) {
    debugSpawnCardInGame(playerId, cardType, this.state, (msg) =>
      this.logAction(msg)
    );
  }

  debugForceTurn(playerId: string) {
    debugForceTurnInGame(
      playerId,
      this.state,
      (msg) => this.logAction(msg),
      this.botTimeoutId
    );
  }

  // AI
  triggerBotTurn() {
    if (this.botTimeoutId) {
      clearTimeout(this.botTimeoutId);
    }
    this.botTimeoutId = setTimeout(() => {
      executeBotTurn({
        state: this.state,
        localPlayerId: this.localPlayerId,
        drawCard: (pid) => this.drawCard(pid),
        playCards: (pid, cids, tid) => this.playCards(pid, cids, tid),
        resolvePendingAction: (data) => this.resolvePendingAction(data),
        sendEmote: (pid, text) => this.sendEmote(pid, text)
      });
    }, 2000);
  }
}

// Singleton store instance export with HMR persistence
const getGlobalStore = (): GameStore => {
  if (typeof window !== 'undefined') {
    const globalWindow = window as unknown as { __gameStore: GameStore };
    if (!globalWindow.__gameStore) {
      globalWindow.__gameStore = new GameStore();
    }
    return globalWindow.__gameStore;
  }
  return new GameStore();
};

export const gameStore: GameStore = getGlobalStore();
