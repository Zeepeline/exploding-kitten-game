import { SvelteMap } from 'svelte/reactivity';
import type { Card, GameState } from '../types/game';
import { shuffle } from '../utils/deck';

export interface BotContext {
  state: GameState;
  localPlayerId: string | null;
  drawCard: (playerId: string) => void;
  playCards: (playerId: string, cardIds: string[], targetId?: string) => void;
  resolvePendingAction: (actionData?: {
    playerId?: string;
    reorderedCards?: Card[];
    garbageCardId?: string;
    index?: number;
    keepCard?: boolean;
  }) => void;
  sendEmote: (playerId: string, text: string) => void;
}

export const BOT_CHATTER_MESSAGES = [
  'HAHAHA!',
  'HMM...',
  'EZ!',
  'PANIK GA?',
  'SABAR DULU!',
  'GGWP!',
  'HOKI DOANG!',
  'GA TAKUT!',
  'UPS!'
];

/**
 * Logika pengambilan keputusan giliran BOT dengan Logging & Auto-Recovery Watchdog.
 */
export function executeBotTurn(ctx: BotContext) {
  const {
    state,
    localPlayerId,
    drawCard,
    playCards,
    resolvePendingAction,
    sendEmote
  } = ctx;
  const currentPlayer = state.players[state.currentPlayerIndex];

  if (state.status !== 'playing') return;
  if (!currentPlayer?.isAlive || !currentPlayer?.isBot) return;

  // Di mode online, hanya pemain pertama (host) yang menjalankan AI agar tidak konflik
  if (state.gameMode === 'online' && state.players[0]?.id !== localPlayerId) {
    return;
  }

  console.log(
    `🤖 [BotAI] Memulai giliran: ${currentPlayer.name} (Index: ${state.currentPlayerIndex}, Sisa Giliran: ${state.currentTurnRemaining})`
  );

  // Selesaikan aksi pending (seperti SeeTheFuture/AlterTheFuture) SEBELUM melakukan hal lain
  if (
    state.pendingAction &&
    'playerId' in state.pendingAction &&
    state.pendingAction.playerId === currentPlayer.id
  ) {
    try {
      console.log(
        `🤖 [BotAI] ${currentPlayer.name} menyelesaikan pendingAction:`,
        state.pendingAction.type
      );
      if (state.pendingAction.type === 'AlterTheFuture') {
        const shuffled = shuffle<Card>(state.pendingAction.cards);
        resolvePendingAction({ reorderedCards: shuffled });
      } else {
        resolvePendingAction();
      }
    } catch (e) {
      console.error('🚨 [BotAI] Gagal menyelesaikan pending action:', e);
      state.pendingAction = null;
    }
    return;
  }

  try {
    const hand = currentPlayer.hand;
    const playAction = Math.random() > 0.4; // 60% chance to play an action

    if (playAction) {
      // Cari kartu aksi yang bisa dimainkan
      const actionableCards = hand.filter((c) =>
        [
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
          'DrawFromTheBottom'
        ].includes(c.type)
      );

      if (actionableCards.length > 0) {
        const cardToPlay =
          actionableCards[Math.floor(Math.random() * actionableCards.length)];

        // Bot emotes based on card played
        if (
          [
            'Attack',
            'TargetedAttack',
            'PersonalAttack',
            'CatomicBomb'
          ].includes(cardToPlay.type)
        ) {
          sendEmote(currentPlayer.id, 'RASAKAN INI!');
        } else if (
          ['SeeTheFuture', 'AlterTheFuture'].includes(cardToPlay.type)
        ) {
          sendEmote(currentPlayer.id, 'HMM...');
        } else if (cardToPlay.type === 'Favor') {
          sendEmote(currentPlayer.id, 'MINTA DONG!');
        } else if (
          cardToPlay.type === 'Skip' ||
          cardToPlay.type === 'SuperSkip'
        ) {
          sendEmote(currentPlayer.id, 'BYE!');
        } else if (cardToPlay.type === 'Shuffle') {
          sendEmote(currentPlayer.id, 'KARTU BUSUK!');
        }

        let targetId: string | undefined = undefined;
        if (['TargetedAttack', 'Favor'].includes(cardToPlay.type)) {
          const validTargets = state.players.filter(
            (p) => p.id !== currentPlayer.id && p.isAlive
          );
          if (validTargets.length > 0) {
            targetId =
              validTargets[Math.floor(Math.random() * validTargets.length)].id;
          }
        }

        console.log(
          `🤖 [BotAI] ${currentPlayer.name} memainkan kartu:`,
          cardToPlay.name,
          { targetId }
        );
        playCards(currentPlayer.id, [cardToPlay.id], targetId);
        return;
      }

      // Coba mainkan sepasang kartu (Pair)
      const typeCounts = new SvelteMap<string, string[]>();
      for (const c of hand) {
        if (['Defuse', 'ExplodingKitten'].includes(c.type)) continue;
        if (!typeCounts.has(c.type)) typeCounts.set(c.type, []);
        typeCounts.get(c.type)!.push(c.id);
      }

      for (const [, ids] of typeCounts.entries()) {
        if (ids.length >= 2) {
          const validTargets = state.players.filter(
            (p) => p.id !== currentPlayer.id && p.isAlive && p.hand.length > 0
          );
          if (validTargets.length > 0) {
            const targetId =
              validTargets[Math.floor(Math.random() * validTargets.length)].id;
            console.log(
              `🤖 [BotAI] ${currentPlayer.name} memainkan Pair kartu:`,
              ids,
              { targetId }
            );
            playCards(currentPlayer.id, [ids[0], ids[1]], targetId);
            return;
          }
        }
      }
    }

    // Default action: Ambil kartu dari dek
    console.log(`🤖 [BotAI] ${currentPlayer.name} menarik kartu dari dek.`);
    drawCard(currentPlayer.id);
  } catch (error) {
    console.error(
      `🚨 [BotAI ERROR] Giliran ${currentPlayer.name} mengalami kegagalan:`,
      error,
      {
        state: JSON.parse(JSON.stringify(state)),
        currentPlayer: JSON.parse(JSON.stringify(currentPlayer))
      }
    );
    // Recovery fallback: paksa ambil kartu agar game tidak stuck
    try {
      console.warn(
        `⚠️ [BotAI Recovery] Mencoba fallback drawCard untuk ${currentPlayer.name}...`
      );
      drawCard(currentPlayer.id);
    } catch (fallbackError) {
      console.error(
        `💥 [BotAI Fatal] Fallback drawCard juga gagal:`,
        fallbackError
      );
    }
  }
}

/**
 * Logika Bot untuk memainkan kartu NOPE saat ada aksi pemain lain.
 */
export function checkBotNopeInterruption(
  ctx: BotContext,
  botNopedHistory: Set<string>
) {
  const { state, playCards } = ctx;
  if (!state.interruptionPending) return;

  const historyKey = `${state.interruptionPending.timeoutAt}_${state.interruptionPending.nopeCount}`;
  if (botNopedHistory.has(historyKey)) return;
  botNopedHistory.add(historyKey);

  const pending = state.interruptionPending;
  const botsWithNope = state.players.filter(
    (p) => p.isAlive && p.isBot && p.hand.some((c) => c.type === 'Nope')
  );

  for (const bot of botsWithNope) {
    const isTargeted =
      pending.targetId === bot.id ||
      (pending.targetId === undefined && pending.playerId !== bot.id);
    const chance = isTargeted ? 0.8 : 0.2;

    if (Math.random() < chance) {
      const nopeCard = bot.hand.find((c) => c.type === 'Nope');
      if (nopeCard) {
        setTimeout(
          () => {
            if (
              state.interruptionPending?.timeoutAt === pending.timeoutAt &&
              state.interruptionPending.nopeCount === pending.nopeCount
            ) {
              console.log(`🤖 [BotAI] ${bot.name} melempar NOPE!`);
              playCards(bot.id, [nopeCard.id]);
            }
          },
          1000 + Math.random() * 2000
        );
        break; // Hanya 1 bot yang mencoba Nope di satu waktu
      }
    }
  }
}
