import type PartySocket from 'partysocket';
import type { Card, GameState } from '../types/game';
import { shuffle } from '../utils/deck';
import type { TurnContext } from './turnManager';
import {
  endCurrentTurn,
  checkExplodingKittens,
  checkWinCondition
} from './turnManager';

export interface PendingActionContext {
  state: GameState;
  localPlayerId: string | null;
  logAction: (msg: string) => void;
  triggerBotTurn: () => void;
  socket: PartySocket | null;
  turnCtx: TurnContext;
}

/**
 * Menyelesaikan aksi modal interaktif (AlterTheFuture, DigDeeper, Bury, GarbageCollection).
 */
export function resolvePendingAction(
  actionData:
    | {
        playerId?: string;
        reorderedCards?: Card[];
        garbageCardId?: string;
        index?: number;
        keepCard?: boolean;
      }
    | undefined,
  ctx: PendingActionContext
) {
  const { state, localPlayerId, logAction, triggerBotTurn, socket, turnCtx } =
    ctx;
  if (!state.pendingAction) return;

  const localPlayer =
    state.gameMode === 'online' && localPlayerId
      ? state.players.find((p) => p.id === localPlayerId)
      : state.gameMode === 'solo'
        ? state.players.find((p) => !p.isBot)
        : state.players[state.currentPlayerIndex];

  const pid =
    actionData?.playerId ||
    localPlayer?.id ||
    state.players[state.currentPlayerIndex].id;

  if (state.gameMode === 'online') {
    socket?.send(
      JSON.stringify({
        type: 'RESOLVE_PENDING',
        playerId: pid,
        actionData
      })
    );
    return;
  }

  if (state.pendingAction.type === 'GarbageCollection') {
    if (!actionData?.garbageCardId) return;

    const pIdx = state.players.findIndex((p) => p.id === pid);
    if (pIdx === -1) return;
    const player = state.players[pIdx];

    const cIdx = player.hand.findIndex(
      (c) => c.id === actionData.garbageCardId
    );
    if (cIdx !== -1) {
      const [card] = player.hand.splice(cIdx, 1);
      state.pendingAction.submittedCards.push(card);
    }

    state.pendingAction.pendingPlayerIds =
      state.pendingAction.pendingPlayerIds.filter((id: string) => id !== pid);

    if (state.pendingAction.pendingPlayerIds.length === 0) {
      state.deck.push(...state.pendingAction.submittedCards);
      state.deck = shuffle(state.deck);
      state.pendingAction = null;
      logAction(`Semua pemain telah mengembalikan 1 kartu ke dek. Dek diacak.`);
      if (
        state.status === 'playing' &&
        state.players[state.currentPlayerIndex]?.isBot
      ) {
        triggerBotTurn();
      }
    }
    return;
  }

  const action = state.pendingAction;
  state.pendingAction = null;

  if (action.type === 'AlterTheFuture') {
    if (actionData && Array.isArray(actionData.reorderedCards)) {
      const count = action.cards.length;
      for (let i = 0; i < count; i++) {
        state.deck.pop();
      }
      const newArrangement: Card[] = actionData.reorderedCards;
      for (let i = newArrangement.length - 1; i >= 0; i--) {
        state.deck.push(newArrangement[i]);
      }
    }
  } else if (action.type === 'DigDeeper') {
    const pIdx = state.players.findIndex((p) => p.id === pid);
    if (pIdx !== -1) {
      if (actionData?.keepCard) {
        state.players[pIdx].hand.push(action.card);
        state.deck.pop();
        logAction(
          `${state.players[pIdx].name} menggali dalam dan mengambil kartu teratas.`
        );
        checkExplodingKittens(state.players[pIdx], turnCtx);
      } else {
        const nextCard = state.deck[state.deck.length - 2];
        if (nextCard) {
          state.players[pIdx].hand.push(nextCard);
          state.deck.splice(state.deck.length - 2, 1);
          logAction(
            `${state.players[pIdx].name} mengembalikan kartu teratas dan mengambil kartu di bawahnya.`
          );
          checkExplodingKittens(state.players[pIdx], turnCtx);
        }
      }
      endCurrentTurn(turnCtx);
    }
  } else if (action.type === 'Bury') {
    const insertIndex =
      actionData?.index ?? Math.floor(Math.random() * (state.deck.length + 1));
    state.deck.splice(insertIndex, 0, action.card);
    logAction(`Kartu telah dikubur (Bury) kembali ke dalam deck.`);
  } else if (action.type === 'Favor') {
    if (actionData?.garbageCardId) {
      const targetPlayer = state.players.find((p) => p.id === action.targetId);
      const requesterPlayer = state.players.find(
        (p) => p.id === action.requesterId
      );
      if (targetPlayer && requesterPlayer) {
        const cIdx = targetPlayer.hand.findIndex(
          (c) => c.id === actionData.garbageCardId
        );
        if (cIdx !== -1) {
          const [givenCard] = targetPlayer.hand.splice(cIdx, 1);
          requesterPlayer.hand.push(givenCard);
          logAction(
            `${targetPlayer.name} memberikan kartu ${givenCard.name} kepada ${requesterPlayer.name} (Favor).`
          );
        }
      }
    }
  } else if (action.type === 'Attack') {
    if (actionData?.playerId) {
      const targetIdx = state.players.findIndex(
        (p) => p.id === actionData.playerId
      );
      if (targetIdx !== -1) {
        const target = state.players[targetIdx];
        const currentRemaining = Math.max(1, state.currentTurnRemaining);
        const turnsToPass = currentRemaining - 1 + 2;
        state.currentTurnRemaining = 0;
        state.currentPlayerIndex = targetIdx;
        state.currentTurnRemaining = turnsToPass;
        const player = state.players.find((p) => p.id === action.playerId);
        logAction(
          `${player?.name || 'Pemain'} menyerang ${target.name}! ${target.name} harus mengambil ${turnsToPass} giliran!`
        );
        if (target.isBot) turnCtx.sendEmote(target.id, 'TIDAAAK!');
        checkWinCondition(state);
        if (state.status === 'playing' && target.isBot) triggerBotTurn();
      }
    }
  } else if (action.type === 'SelectFavorTarget') {
    if (actionData?.playerId) {
      const target = state.players.find((p) => p.id === actionData.playerId);
      if (target && target.hand.length > 0) {
        if (target.isBot) {
          const randIdx = Math.floor(Math.random() * target.hand.length);
          const [givenCard] = target.hand.splice(randIdx, 1);
          const player = state.players.find((p) => p.id === action.playerId);
          player?.hand.push(givenCard);
          logAction(
            `${target.name} memberikan kartu ${givenCard.name} kepada ${player?.name} (Favor).`
          );
          if (target.isBot) turnCtx.sendEmote(target.id, 'AMPUN BANG!');
        } else {
          state.pendingAction = {
            type: 'Favor',
            requesterId: action.playerId,
            targetId: target.id
          };
        }
      }
    }
  } else if (action.type === 'SelectTargetedAttack') {
    if (actionData?.playerId) {
      const targetIdx = state.players.findIndex(
        (p) => p.id === actionData.playerId
      );
      if (targetIdx !== -1) {
        const target = state.players[targetIdx];
        const currentRemaining = Math.max(1, state.currentTurnRemaining);
        const turnsToPass = currentRemaining - 1 + 2;
        state.currentTurnRemaining = 0;
        state.currentPlayerIndex = targetIdx;
        state.currentTurnRemaining = turnsToPass;
        const player = state.players.find((p) => p.id === action.playerId);
        logAction(
          `${player?.name || 'Pemain'} menyerang berpresisi pada ${target.name}! ${target.name} harus mengambil ${turnsToPass} giliran!`
        );
        if (target.isBot) turnCtx.sendEmote(target.id, 'TIDAAAK!');
        checkWinCondition(state);
        if (state.status === 'playing' && target.isBot) triggerBotTurn();
      }
    }
  } else if (action.type === 'SelectCurseTarget') {
    if (actionData?.playerId) {
      const target = state.players.find((p) => p.id === actionData.playerId);
      if (target) {
        target.isBlind = true;
        target.hand = shuffle(target.hand);
        const player = state.players.find((p) => p.id === action.playerId);
        logAction(
          `${player?.name || 'Pemain'} menggunakan Curse of the Cat Butt pada ${target.name}!`
        );
      }
    }
  } else if (action.type === 'SelectMarkTarget') {
    if (actionData?.playerId) {
      const target = state.players.find((p) => p.id === actionData.playerId);
      if (target && target.hand.length > 0) {
        const unMarkedCards = target.hand.filter((c) => !c.isMarked);
        if (unMarkedCards.length > 0) {
          const randomCard =
            unMarkedCards[Math.floor(Math.random() * unMarkedCards.length)];
          randomCard.isMarked = true;
          const player = state.players.find((p) => p.id === action.playerId);
          logAction(
            `${player?.name || 'Pemain'} menandai 1 kartu milik ${target.name}!`
          );
        }
      }
    }
  } else if (action.type === 'SelectPairTarget') {
    if (actionData?.playerId && actionData?.garbageCardId) {
      // garbageCardId di sini adalah cardId yang dipilih dari tangan target
      const target = state.players.find((p) => p.id === actionData.playerId);
      const player = state.players.find((p) => p.id === action.playerId);
      if (target && player) {
        const cIdx = target.hand.findIndex(
          (c) => c.id === actionData.garbageCardId
        );
        if (cIdx !== -1) {
          const [stolenCard] = target.hand.splice(cIdx, 1);
          player.hand.push(stolenCard);
          logAction(
            `${player.name} mencuri kartu ${stolenCard.name} dari tangan ${target.name} (Pair)!`
          );
          if (target.isBot) turnCtx.sendEmote(target.id, 'AMPUN BANG!');
          checkExplodingKittens(player, turnCtx);
        }
      }
    }
  } else if (action.type === 'SelectThreeCardTarget') {
    if (actionData?.playerId && actionData?.garbageCardId) {
      // garbageCardId di sini adalah cardId spesifik yang diminta secara terbuka
      const target = state.players.find((p) => p.id === actionData.playerId);
      const player = state.players.find((p) => p.id === action.playerId);
      if (target && player) {
        const cIdx = target.hand.findIndex(
          (c) => c.id === actionData.garbageCardId
        );
        if (cIdx !== -1) {
          const [stolenCard] = target.hand.splice(cIdx, 1);
          player.hand.push(stolenCard);
          logAction(
            `${player.name} merampas kartu terbuka ${stolenCard.name} dari tangan ${target.name} (3-Card Combo)!`
          );
          if (target.isBot) turnCtx.sendEmote(target.id, 'TIDAAAK!');
          checkExplodingKittens(player, turnCtx);
        }
      }
    }
  } else if (action.type === 'SelectFiveCardTarget') {
    if (actionData?.garbageCardId) {
      // garbageCardId di sini adalah id kartu yang dipilih dari discardPile
      const player = state.players.find((p) => p.id === action.playerId);
      if (player) {
        const dIdx = state.discardPile.findIndex(
          (c) => c.id === actionData.garbageCardId
        );
        if (dIdx !== -1) {
          const [recoveredCard] = state.discardPile.splice(dIdx, 1);
          player.hand.push(recoveredCard);
          logAction(
            `${player.name} mengambil kembali ${recoveredCard.name} dari Tumpukan Buang (5-Card Combo)!`
          );
        }
      }
    }
  }
}

/**
 * Menyelesaikan peletakan bom setelah Defuse.
 */
export function resolveDefuse(index: number, ctx: PendingActionContext) {
  const { state, turnCtx } = ctx;
  if (
    state.pendingAction?.type !== 'Defuse' &&
    state.pendingAction?.type !== 'PlaceImplodingKitten'
  )
    return;

  if (state.gameMode === 'online') {
    resolvePendingAction({ index }, ctx);
    return;
  }

  const { kitten, playerId } = state.pendingAction as {
    type: string;
    playerId: string;
    kitten: Card;
  };
  let kittenToInsert = kitten;
  if (state.pendingAction.type === 'PlaceImplodingKitten') {
    kittenToInsert = { ...kitten, isFaceUp: true };
  }
  state.deck.splice(index, 0, kittenToInsert);
  state.explosionAlert = {
    playerId: playerId,
    card: kittenToInsert,
    status: 'reinserted',
    insertIndex: index,
    timestamp: Date.now()
  };
  state.pendingAction = null;
  endCurrentTurn(turnCtx);
}
