import type { GameState } from '../types/game';
import { audio } from '../utils/audio';
import {
  handleExplosion,
  endCurrentTurn,
  checkWinCondition
} from './turnManager';
import type { TurnContext } from './turnManager';

export interface CardActionContext {
  state: GameState;
  localPlayerId: string | null;
  turnCtx: TurnContext;
  logAction: (msg: string) => void;
  checkBotInterruptions: () => void;
  resolveInterruptionOffline: () => void;
}

/**
 * Logika menarik kartu (Draw Card) dari dek.
 */
export function handleDrawCard(playerId: string, ctx: CardActionContext) {
  const { state, localPlayerId, turnCtx, logAction } = ctx;
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  if (state.deck.length === 0) {
    logAction(`${player.name} mengakhiri giliran karena dek habis.`);
    turnCtx.state = state;
    endCurrentTurn(turnCtx);
    return;
  }

  const card = state.deck.pop();
  if (!card) return;

  if (player.isBlind) {
    player.isBlind = false;
    logAction(
      `${player.name} telah menarik kartu, efek Kutukan Kucing (Blind) sembuh!`
    );
  }

  logAction(`${player.name} menarik kartu.`);

  const localPlayer =
    state.gameMode === 'online' && localPlayerId
      ? state.players.find((p) => p.id === localPlayerId)
      : state.gameMode === 'solo'
        ? state.players.find((p) => !p.isBot)
        : state.players[state.currentPlayerIndex];

  if (localPlayer && player.id === localPlayer.id) {
    state.lastDrawnCard = card;
  }

  if (card.type === 'BarkingKitten') {
    const trapper = state.players.find(
      (p) => p.isAlive && p.id !== player.id && p.deployedBarkingKitten
    );
    if (trapper) {
      logAction(
        `${player.name} menarik Barking Kitten! Jebakan ${trapper.name} MELEDAK di wajah ${player.name}!`
      );
      trapper.deployedBarkingKitten = false;
      handleExplosion(player, card, turnCtx);
    } else {
      player.hand.push(card);
      endCurrentTurn(turnCtx);
    }
  } else if (card.type === 'ImplodingKitten') {
    if (card.isFaceUp) {
      audio.playExplosion();
      logAction(`${player.name} meledak (Imploding Kitten)!`);
      player.isAlive = false;
      state.deadPlayerIds = state.deadPlayerIds || [];
      state.deadPlayerIds.push(player.id);
      state.discardPile.push(card);

      const explodingInHand = player.hand.filter(
        (c) => c.type === 'ExplodingKitten'
      );
      const otherCards = player.hand.filter(
        (c) => c.type !== 'ExplodingKitten'
      );
      state.discardPile.push(...otherCards);

      for (const ek of explodingInHand) {
        const randomPos = Math.floor(Math.random() * (state.deck.length + 1));
        state.deck.splice(randomPos, 0, ek);
        logAction(`1 Exploding Kitten rahasia kembali ke deck!`);
      }

      player.hand = [];
      checkWinCondition(state);
      if (state.status === 'playing') endCurrentTurn(turnCtx);
    } else {
      if (player.isBot) {
        const randomPos = Math.floor(Math.random() * (state.deck.length + 1));
        state.deck.splice(randomPos, 0, { ...card, isFaceUp: true });
        endCurrentTurn(turnCtx);
      } else {
        state.pendingAction = {
          type: 'PlaceImplodingKitten',
          playerId: player.id,
          kitten: card
        };
      }
    }
  } else if (card.type === 'ExplodingKitten') {
    const hasStreakingKitten = player.hand.some(
      (c) => c.type === 'StreakingKitten'
    );
    if (hasStreakingKitten) {
      player.hand.push(card);
      endCurrentTurn(turnCtx);
    } else {
      handleExplosion(player, card, turnCtx);
    }
  } else {
    player.hand.push(card);
    endCurrentTurn(turnCtx);
  }
}

/**
 * Mencuri kartu acak dari lawan.
 */
export function stealRandomCard(
  playerId: string,
  targetId: string,
  state: GameState,
  logAction: (msg: string) => void,
  sendEmote: (pid: string, text: string) => void,
  turnCtx: TurnContext
) {
  const player = state.players.find((p) => p.id === playerId);
  const target = state.players.find((p) => p.id === targetId);
  if (!player || !target) return;

  if (target.hand.length > 0) {
    const randomIndex = Math.floor(Math.random() * target.hand.length);
    const [stolenCard] = target.hand.splice(randomIndex, 1);
    player.hand.push(stolenCard);
    logAction(
      `${player.name} mencuri kartu ${stolenCard.name} dari ${target.name}!`
    );

    if (target.isBot) {
      sendEmote(target.id, 'AMPUN BANG!');
    } else if (player.isBot) {
      sendEmote(player.id, 'MANTAP!');
    }

    // Cek jika mencuri Exploding Kitten tanpa Streaking Kitten
    const hasStreakingKitten = player.hand.some(
      (c) => c.type === 'StreakingKitten'
    );
    const explodingKittens = player.hand.filter(
      (c) => c.type === 'ExplodingKitten'
    );
    if (explodingKittens.length > 0 && !hasStreakingKitten) {
      for (const kitten of explodingKittens) {
        const kIdx = player.hand.findIndex((c) => c.id === kitten.id);
        player.hand.splice(kIdx, 1);
        handleExplosion(player, kitten, turnCtx);
      }
    }
  }
}
