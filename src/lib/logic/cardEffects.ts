import type { Card, GameState, Player } from '../types/game';
import { shuffle } from '../utils/deck';
import { audio } from '../utils/audio';

export interface CardEffectContext {
  state: GameState;
  currentPlayer: Player;
  logAction: (msg: string) => void;
  moveToNextPlayer: (turns?: number) => void;
  endCurrentTurn: () => void;
  checkWinCondition: () => void;
  triggerBotTurn: () => void;
  handleExplosion: (player: Player, kitten: Card) => void;
  stealRandomCard: (playerId: string, targetId: string) => void;
  sendEmote: (playerId: string, text: string) => void;
  resolvePendingAction: (actionData?: {
    playerId?: string;
    reorderedCards?: Card[];
    garbageCardId?: string;
    index?: number;
    keepCard?: boolean;
  }) => void;
}

/**
 * Eksekusi efek kartu saat interupsi kartu selesai (tidak di-Nope).
 */
export function executeCardEffect(
  card: Card,
  playerId: string,
  targetId: string | undefined,
  ctx: CardEffectContext
) {
  const {
    state,
    currentPlayer,
    logAction,
    moveToNextPlayer,
    endCurrentTurn,
    checkWinCondition,
    triggerBotTurn,
    handleExplosion,
    sendEmote
  } = ctx;

  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  logAction(`${player.name} mengeksekusi ${card.type}!`);

  switch (card.type) {
    case 'Attack': {
      if (player.isBot) {
        // Bot otomatis memilih target lawan yang masih hidup
        const validOpponents = state.players.filter(
          (p) => p.isAlive && p.id !== playerId
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          const targetIdx = state.players.findIndex((p) => p.id === chosen.id);
          const currentRemaining = Math.max(1, state.currentTurnRemaining);
          const turnsToPass = currentRemaining - 1 + 2; // Sisa giliran saat ini + 2 giliran baru
          state.currentTurnRemaining = 0;
          state.currentPlayerIndex = targetIdx;
          state.currentTurnRemaining = turnsToPass;
          sendEmote(chosen.id, 'TIDAAAK!');
          logAction(
            `${player.name} menyerang ${chosen.name}! ${chosen.name} harus mengambil ${turnsToPass} giliran!`
          );
          checkWinCondition();
          if (state.status === 'playing' && chosen.isBot) {
            triggerBotTurn();
          }
        } else {
          moveToNextPlayer(2);
        }
      } else {
        // Pemain manusia memilih target melalui modal / dialog
        state.pendingAction = {
          type: 'Attack',
          playerId: playerId
        };
      }
      break;
    }

    case 'Skip':
      endCurrentTurn();
      break;

    case 'Shuffle':
      state.deck = shuffle(state.deck);
      audio.playShuffle();
      break;

    case 'SeeTheFuture': {
      const peek = state.deck.slice(-3).reverse();
      if (player.isBot) {
        logAction(`${player.name} mengintip 3 kartu teratas dek.`);
      } else {
        state.pendingAction = {
          type: 'SeeTheFuture',
          cards: peek,
          playerId
        };
      }
      break;
    }

    case 'ShareTheFuture': {
      const peek = state.deck.slice(-3).reverse();
      logAction(
        `Share The Future: 1. ${peek[0]?.name || '-'} | 2. ${peek[1]?.name || '-'} | 3. ${peek[2]?.name || '-'}`
      );
      if (!player.isBot) {
        state.pendingAction = {
          type: 'ShareTheFuture',
          cards: peek,
          playerId
        };
      }
      break;
    }

    case 'AlterTheFuture': {
      const peek = state.deck.slice(-3).reverse();
      if (player.isBot) {
        // Bot automatically shuffles the peeked cards on deck
        const count = peek.length;
        for (let i = 0; i < count; i++) {
          state.deck.pop();
        }
        const shuffled = shuffle(peek);
        for (let i = shuffled.length - 1; i >= 0; i--) {
          state.deck.push(shuffled[i]);
        }
        logAction(`${player.name} mengubah urutan 3 kartu teratas dek.`);
      } else {
        state.pendingAction = {
          type: 'AlterTheFuture',
          cards: peek,
          playerId
        };
      }
      break;
    }

    case 'DigDeeper': {
      const topCard = state.deck.slice(-1)[0];
      if (topCard) {
        if (player.isBot) {
          // Bot picks the card directly
          state.deck.pop();
          player.hand.push(topCard);
          logAction(`${player.name} menggali dalam dan mengambil kartu.`);
        } else {
          state.pendingAction = {
            type: 'DigDeeper',
            card: topCard,
            playerId
          };
        }
      }
      break;
    }

    case 'Bury': {
      const topCard = state.deck.pop();
      if (topCard) {
        if (player.isBot) {
          const insertIndex = Math.floor(
            Math.random() * (state.deck.length + 1)
          );
          state.deck.splice(insertIndex, 0, topCard);
          logAction(`${player.name} mengubur kartu kembali ke dalam dek.`);
        } else {
          state.pendingAction = {
            type: 'Bury',
            card: topCard,
            playerId
          };
        }
      }
      break;
    }

    case 'BarkingKitten': {
      const victim = state.players.find(
        (p) =>
          p.isAlive &&
          p.id !== playerId &&
          p.hand.some((c) => c.type === 'BarkingKitten')
      );
      if (victim) {
        logAction(
          `${victim.name} juga memegang Barking Kitten! BARKING KITTEN MELEDAK di wajah ${victim.name}!`
        );
        const barkingCard = victim.hand.find(
          (c) => c.type === 'BarkingKitten'
        )!;
        victim.hand.splice(
          victim.hand.findIndex((c) => c.id === barkingCard.id),
          1
        );
        handleExplosion(victim, barkingCard);
      } else {
        logAction(`${player.name} menyebarkan jebakan Barking Kitten!`);
        player.deployedBarkingKitten = true;
      }
      if (state.status === 'playing' && currentPlayer.isBot) {
        triggerBotTurn();
      }
      break;
    }

    case 'Favor':
      if (player.isBot) {
        const validOpponents = state.players.filter(
          (p) => p.isAlive && p.id !== playerId && p.hand.length > 0
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          const randIdx = Math.floor(Math.random() * chosen.hand.length);
          const [givenCard] = chosen.hand.splice(randIdx, 1);
          player.hand.push(givenCard);
          logAction(
            `${chosen.name} memberikan kartu ${givenCard.name} kepada ${player.name} (Favor).`
          );
          sendEmote(chosen.id, 'AMPUN BANG!');
        }
      } else {
        state.pendingAction = {
          type: 'SelectFavorTarget',
          playerId: playerId
        };
      }
      break;

    case 'Reverse':
      state.playDirection *= -1;
      endCurrentTurn();
      break;

    case 'TargetedAttack':
      if (player.isBot) {
        const validOpponents = state.players.filter(
          (p) => p.isAlive && p.id !== playerId
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          const targetIdx = state.players.findIndex((p) => p.id === chosen.id);
          const currentRemaining = Math.max(1, state.currentTurnRemaining);
          const turnsToPass = currentRemaining - 1 + 2;
          state.currentTurnRemaining = 0;
          state.currentPlayerIndex = targetIdx;
          state.currentTurnRemaining = turnsToPass;
          sendEmote(chosen.id, 'TIDAAAK!');
          logAction(
            `${player.name} menyerang berpresisi pada ${chosen.name}! ${chosen.name} harus mengambil ${turnsToPass} giliran!`
          );
          checkWinCondition();
          if (state.status === 'playing' && chosen.isBot) {
            triggerBotTurn();
          }
        } else {
          moveToNextPlayer(2);
        }
      } else {
        state.pendingAction = {
          type: 'SelectTargetedAttack',
          playerId: playerId
        };
      }
      break;

    case 'PersonalAttack': {
      const currentRemaining = Math.max(1, state.currentTurnRemaining);
      state.currentTurnRemaining = currentRemaining - 1 + 3;
      logAction(`${player.name} terkena Personal Attack! Mengambil 3 giliran berturut-turut!`);
      break;
    }

    case 'SuperSkip':
      state.currentTurnRemaining = 0;
      moveToNextPlayer();
      break;

    case 'DrawFromTheBottom': {
      const bottomCard = state.deck.shift();
      if (bottomCard) {
        logAction(`${currentPlayer.name} menarik kartu dari bawah.`);
        if (bottomCard.type === 'ImplodingKitten') {
          if (bottomCard.isFaceUp) {
            audio.playExplosion();
            logAction(`${currentPlayer.name} meledak (Imploding Kitten)!`);
            currentPlayer.isAlive = false;
            state.deadPlayerIds = state.deadPlayerIds || [];
            state.deadPlayerIds.push(currentPlayer.id);
            state.discardPile.push(bottomCard);
            state.discardPile.push(...currentPlayer.hand);
            currentPlayer.hand = [];
            checkWinCondition();
            if (state.status === 'playing') endCurrentTurn();
          } else {
            if (currentPlayer.isBot) {
              const randomPos = Math.floor(
                Math.random() * (state.deck.length + 1)
              );
              state.deck.splice(randomPos, 0, {
                ...bottomCard,
                isFaceUp: true
              });
              endCurrentTurn();
            } else {
              state.pendingAction = {
                type: 'PlaceImplodingKitten',
                playerId: currentPlayer.id,
                kitten: bottomCard
              };
            }
          }
        } else if (bottomCard.type === 'ExplodingKitten') {
          const hasStreakingKitten = currentPlayer.hand.some(
            (c) => c.type === 'StreakingKitten'
          );
          if (hasStreakingKitten) {
            currentPlayer.hand.push(bottomCard);
            endCurrentTurn();
          } else {
            handleExplosion(currentPlayer, bottomCard);
          }
        } else {
          currentPlayer.hand.push(bottomCard);
          endCurrentTurn();
        }
      }
      break;
    }

    case 'SwapTopAndBottom': {
      if (state.deck.length > 1) {
        const top = state.deck.pop()!;
        const bottom = state.deck.shift()!;
        state.deck.push(bottom);
        state.deck.unshift(top);
      }
      break;
    }

    case 'CurseOfTheCatButt':
      if (player.isBot) {
        const validOpponents = state.players.filter(
          (p) => p.isAlive && p.id !== playerId
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          chosen.isBlind = true;
          chosen.hand = shuffle(chosen.hand);
          logAction(
            `${player.name} menggunakan Curse of the Cat Butt pada ${chosen.name}!`
          );
        }
      } else {
        state.pendingAction = {
          type: 'SelectCurseTarget',
          playerId: playerId
        };
      }
      break;

    case 'Mark':
      if (player.isBot) {
        const validOpponents = state.players.filter(
          (p) => p.isAlive && p.id !== playerId && p.hand.length > 0
        );
        if (validOpponents.length > 0) {
          const chosen =
            validOpponents[Math.floor(Math.random() * validOpponents.length)];
          const unMarkedCards = chosen.hand.filter((c) => !c.isMarked);
          if (unMarkedCards.length > 0) {
            const randomCard =
              unMarkedCards[Math.floor(Math.random() * unMarkedCards.length)];
            randomCard.isMarked = true;
            logAction(`${player.name} menandai 1 kartu milik ${chosen.name}!`);
          }
        }
      } else {
        state.pendingAction = {
          type: 'SelectMarkTarget',
          playerId: playerId
        };
      }
      break;

    case 'CatomicBomb': {
      const bombs = state.deck.filter(
        (c) => c.type === 'ExplodingKitten' || c.type === 'ImplodingKitten'
      );
      const rest = shuffle(
        state.deck.filter(
          (c) => c.type !== 'ExplodingKitten' && c.type !== 'ImplodingKitten'
        )
      );
      state.deck = [...rest, ...bombs]; // Semua bom diletakkan di paling atas
      logAction(`${player.name} menjatuhkan CATOMIC BOMB! Seluruh bom terkumpul di puncak dek!`);
      endCurrentTurn(); // Ends turn without drawing
      break;
    }

    case 'GarbageCollection': {
      const playersWithCards = state.players.filter(
        (p) => p.isAlive && p.hand.length > 0
      );

      if (playersWithCards.length > 0) {
        state.pendingAction = {
          type: 'GarbageCollection',
          pendingPlayerIds: playersWithCards.map((p) => p.id),
          submittedCards: []
        };

        // Biarkan bot otomatis memilih kartu
        setTimeout(() => {
          if (state.pendingAction?.type !== 'GarbageCollection') return;

          playersWithCards.forEach((p) => {
            if (p.isBot) {
              const randCard =
                p.hand[Math.floor(Math.random() * p.hand.length)];
              ctx.resolvePendingAction({
                playerId: p.id,
                garbageCardId: randCard.id
              });
            }
          });
        }, 1500);
      }
      break;
    }

    default:
      break;
  }

  if (state.status === 'playing' && currentPlayer.isBot) {
    triggerBotTurn();
  }
}
