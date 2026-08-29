import type { GameState, Player, Card } from '../types/game';
import { audio } from '../utils/audio';
import {
  generateStandardDeck,
  generateQuickDeck,
  shuffle,
  createCard
} from '../utils/deck';

export interface TurnContext {
  state: GameState;
  logAction: (msg: string) => void;
  triggerBotTurn: () => void;
  sendEmote: (playerId: string, text: string) => void;
}

/**
 * Menginisialisasi dek dan status awal game saat mulai bermain.
 */
export function initializeGameBoard(
  state: GameState,
  logAction: (msg: string) => void
) {
  const isQuick = state.deckType === 'quick';
  let deck = isQuick ? generateQuickDeck() : generateStandardDeck();
  const defuses: Card[] = [];

  // Pisahkan Defuse
  deck = deck.filter((c) => {
    if (c.type === 'Defuse') {
      defuses.push(c);
      return false;
    }
    return true;
  });

  // Acak sisa kartu
  deck = shuffle(deck);

  // Bagi kartu ke pemain (1 Defuse + 7 kartu acak = 8 kartu)
  state.players.forEach((p) => {
    p.hand = [];
    p.isAlive = true;
    p.deployedBarkingKitten = false;
    p.isBlind = false;

    if (defuses.length > 0) {
      p.hand.push(defuses.pop()!);
    }

    // Pembagian Kartu Awal:
    // Quick Mode: 1 Defuse + 2 kartu acak = 3 kartu awal (dek sisa ~16-18 kartu)
    // Standard Mode: 1 Defuse + 4 kartu acak = 5 kartu awal
    const initialDrawCount = isQuick ? 2 : 4;
    for (let i = 0; i < initialDrawCount; i++) {
      p.hand.push(deck.pop()!);
    }
  });

  // Masukkan sisa Defuse ke deck
  deck.push(...defuses);

  // Masukkan Exploding Kittens (Jumlah Pemain - 1)
  const numKittens = state.players.length - 1;
  for (let i = 0; i < numKittens; i++) {
    deck.push(
      createCard('ExplodingKitten', 'Exploding Kitten', 'BOOM! Kamu meledak!')
    );
  }

  state.deck = shuffle(deck);
  state.discardPile = [];
  state.currentTurnRemaining = 1;
  state.playDirection = 1;
  state.pendingAction = null;
  state.currentPlayerIndex = Math.floor(Math.random() * state.players.length);
  state.deadPlayerIds = [];
  state.status = 'playing';
  state.winner = null;

  logAction('Permainan Exploding Kittens dimulai!');
}

/**
 * Cek kondisi kemenangan (hanya 1 pemain hidup tersisa).
 */
export function checkWinCondition(state: GameState) {
  const alivePlayers = state.players.filter((p) => p.isAlive);
  if (alivePlayers.length === 1) {
    state.status = 'finished';
    state.winner = alivePlayers[0];
  }
}

/**
 * Cek kondisi deadlock jika kartu habis dan tak ada lagi aksi yang bisa diambil.
 */
export function checkDeadlock(state: GameState): boolean {
  if (state.deck.length > 0) return false;

  const actionCards = [
    'Attack',
    'TargetedAttack',
    'PersonalAttack',
    'Skip',
    'SuperSkip',
    'Reverse',
    'Shuffle',
    'Favor',
    'SeeTheFuture',
    'AlterTheFuture',
    'CatomicBomb',
    'GarbageCollection',
    'SwapTopAndBottom',
    'DrawFromTheBottom',
    'BarkingKitten',
    'Mark',
    'CurseOfTheCatButt'
  ];

  for (const p of state.players) {
    if (!p.isAlive) continue;
    if (p.hand.some((c) => actionCards.includes(c.type))) return false;

    const counts: Record<string, number> = {};
    for (const c of p.hand) {
      if (
        ['ExplodingKitten', 'ImplodingKitten', 'StreakingKitten'].includes(
          c.type
        )
      )
        continue;
      counts[c.type] = (counts[c.type] || 0) + 1;
      if (counts[c.type] >= 2) return false;
    }
  }

  return true;
}

/**
 * Berpindah ke pemain berikutnya yang masih hidup.
 */
export function moveToNextPlayer(turns: number = 1, ctx: TurnContext) {
  const { state, triggerBotTurn } = ctx;
  if (isNaN(state.currentPlayerIndex)) {
    state.currentPlayerIndex = 0;
  }

  do {
    const direction = state.playDirection || 1;
    let nextIndex = state.currentPlayerIndex + direction;
    if (nextIndex >= state.players.length) {
      nextIndex = 0;
    } else if (nextIndex < 0) {
      nextIndex = state.players.length - 1;
    }
    state.currentPlayerIndex = nextIndex;
  } while (!state.players[state.currentPlayerIndex].isAlive);

  state.currentTurnRemaining = turns;
  checkWinCondition(state);

  const currentPlayer = state.players[state.currentPlayerIndex];
  if (state.status === 'playing' && currentPlayer.isBot) {
    triggerBotTurn();
  }
}

/**
 * Mengakhiri giliran pemain yang sedang aktif.
 */
export function endCurrentTurn(ctx: TurnContext) {
  const { state, logAction, triggerBotTurn } = ctx;
  const currentPlayer = state.players[state.currentPlayerIndex];

  if (!currentPlayer.isAlive) {
    state.currentTurnRemaining = 0;
  } else {
    state.currentTurnRemaining -= 1;
  }

  if (state.currentTurnRemaining <= 0) {
    moveToNextPlayer(1, ctx);
  }

  if (state.status === 'playing') {
    if (checkDeadlock(state)) {
      logAction(
        'DEADLOCK! Tidak ada pemain yang bisa bergerak. Permainan seri!'
      );
      state.status = 'finished';
      state.winner = null;
      return;
    }

    const currentP = state.players[state.currentPlayerIndex];
    if (currentP.isBot) {
      triggerBotTurn();
    }
  }
}

/**
 * Logika saat pemain terkena bom (Exploding Kitten / Barking Kitten).
 */
export function handleExplosion(
  player: Player,
  kitten: Card,
  ctx: TurnContext
) {
  const { state, logAction, sendEmote } = ctx;
  const isCurrentPlayer =
    player.id === state.players[state.currentPlayerIndex]?.id;
  const defuseIndex = player.hand.findIndex((c) => c.type === 'Defuse');

  if (defuseIndex !== -1) {
    const [defuse] = player.hand.splice(defuseIndex, 1);
    state.discardPile.push(defuse);
    logAction(`${player.name} menjinakkan bom!`);
    if (player.isBot) {
      sendEmote(player.id, 'FIUH! SELAMAT!');
    }

    state.explosionAlert = {
      playerId: player.id,
      card: kitten,
      status: 'defused',
      timestamp: Date.now()
    };

    if (kitten.type === 'BarkingKitten') {
      state.discardPile.push(kitten);
      if (isCurrentPlayer) endCurrentTurn(ctx);
    } else {
      if (player.isBot) {
        const randomPos = Math.floor(Math.random() * (state.deck.length + 1));
        state.deck.splice(randomPos, 0, kitten);
        state.explosionAlert = {
          playerId: player.id,
          card: kitten,
          status: 'reinserted',
          insertIndex: randomPos,
          timestamp: Date.now()
        };
        if (isCurrentPlayer) endCurrentTurn(ctx);
      } else {
        state.pendingAction = {
          type: 'Defuse',
          playerId: player.id,
          kitten: kitten
        };
      }
    }
  } else {
    audio.playExplosion();
    logAction(`${player.name} meledak!`);
    state.explosionAlert = {
      playerId: player.id,
      card: kitten,
      status: 'exploding',
      timestamp: Date.now()
    };
    if (player.isBot) {
      sendEmote(player.id, 'TIDAAAK! AKU MELEDAK!');
    } else {
      state.players.forEach((p) => {
        if (p.isBot && p.isAlive && p.id !== player.id && Math.random() > 0.3) {
          setTimeout(() => sendEmote(p.id, 'HAHAHA!'), Math.random() * 1000);
        }
      });
    }

    player.isAlive = false;
    state.deadPlayerIds = state.deadPlayerIds || [];
    state.deadPlayerIds.push(player.id);
    state.discardPile.push(kitten);

    const explodingInHand = player.hand.filter(
      (c) => c.type === 'ExplodingKitten'
    );
    const otherCards = player.hand.filter((c) => c.type !== 'ExplodingKitten');
    state.discardPile.push(...otherCards);

    for (const ek of explodingInHand) {
      const randomPos = Math.floor(Math.random() * (state.deck.length + 1));
      state.deck.splice(randomPos, 0, ek);
      logAction(`1 Exploding Kitten rahasia kembali ke deck!`);
    }

    player.hand = [];
    checkWinCondition(state);
    if (state.status === 'playing' && isCurrentPlayer) {
      endCurrentTurn(ctx);
    }
  }
}

/**
 * Cek apakah pemain memegang Exploding Kitten tanpa Streaking Kitten.
 */
export function checkExplodingKittens(player: Player, ctx: TurnContext) {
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
      handleExplosion(player, kitten, ctx);
    }
  }
}
