/// <reference types="@cloudflare/workers-types" />
import { Server, routePartykitRequest, type Connection } from 'partyserver';
import type { Card, GameState, Player } from '../lib/types/game';
import { generateStandardDeck, shuffle } from '../lib/utils/deck';

interface Env {
  GameServer: DurableObjectNamespace<GameServer>;
}

export class GameServer extends Server<Env> {
  private state: GameState;

  // Timer for Interruption window
  private interruptionTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.state = {
      deck: [],
      discardPile: [],
      players: [],
      currentPlayerIndex: 0,
      currentTurnRemaining: 1,
      status: 'lobby',
      gameMode: 'online',
      winner: null,
      pendingAction: null,
      actionLog: null,
      actionHistory: [],
      playDirection: 1,
      interruptionPending: null
    };
  }

  onConnect(conn: Connection) {
    // A player connected
    conn.send(JSON.stringify({ type: 'SYNC', state: this.state }));
  }

  onMessage(conn: Connection, message: string) {
    const data = JSON.parse(message);

    // Clear last drawn card so animation doesn't replay on unrelated syncs
    this.state.lastDrawnCard = null;

    switch (data.type) {
      case 'CHAT_MESSAGE':
        this.broadcast(
          JSON.stringify({
            type: 'CHAT_MESSAGE',
            senderId: data.senderId,
            senderName: data.senderName,
            text: data.text,
            timestamp: Date.now()
          })
        );
        return; // Don't trigger the state sync

      case 'ADD_PLAYER':
        if (this.state.players.length < 5 && this.state.status === 'lobby') {
          this.state.players.push({
            id: data.playerId,
            name: data.name,
            hand: [],
            isAlive: true,
            isBot: data.isBot
          });
        }
        break;

      case 'START_GAME':
        if (this.state.players.length >= 2) {
          this.startGame();
        }
        break;

      case 'DRAW_CARD':
        if (
          this.state.players[this.state.currentPlayerIndex].id === data.playerId
        ) {
          this.drawCard(data.playerId);
        }
        break;

      case 'PLAY_CARDS':
        // PLAY_CARDS is no longer restricted to currentPlayer because NOPE can be played by anyone
        this.playCards(data.playerId, data.cardIds, data.targetId);
        break;

      case 'RESOLVE_PENDING':
        if (this.state.status === 'playing' && this.state.pendingAction) {
          const action = this.state.pendingAction;
          const pid = data.playerId;

          if (action.type === 'GarbageCollection') {
            if (!data.actionData?.garbageCardId) break;

            const pIdx = this.state.players.findIndex((p) => p.id === pid);
            if (pIdx === -1) break;
            const player = this.state.players[pIdx];

            const cIdx = player.hand.findIndex(
              (c) => c.id === data.actionData.garbageCardId
            );
            if (cIdx !== -1) {
              const [card] = player.hand.splice(cIdx, 1);
              action.submittedCards.push(card);
            }

            action.pendingPlayerIds = action.pendingPlayerIds.filter(
              (id: string) => id !== pid
            );

            if (action.pendingPlayerIds.length === 0) {
              this.state.deck.push(...action.submittedCards);
              this.state.deck = shuffle(this.state.deck);
              this.state.pendingAction = null;
            }
            break;
          }

          // Other actions require it to be the current player
          if (this.state.players[this.state.currentPlayerIndex].id !== pid)
            break;

          this.state.pendingAction = null;

          if (action.type === 'AlterTheFuture') {
            if (
              data.actionData &&
              Array.isArray(data.actionData.reorderedCards)
            ) {
              const count = action.cards.length;
              for (let i = 0; i < count; i++) {
                this.state.deck.pop();
              }
              const newArrangement: Card[] = data.actionData.reorderedCards;
              for (let i = newArrangement.length - 1; i >= 0; i--) {
                this.state.deck.push(newArrangement[i]);
              }
            }
          } else if (
            action.type === 'Defuse' ||
            action.type === 'PlaceImplodingKitten'
          ) {
            let insertIndex = data.actionData?.index;
            if (typeof insertIndex !== 'number')
              insertIndex = this.state.deck.length; // Default to top

            let kittenToInsert = (action as { kitten: Card }).kitten;
            if (action.type === 'PlaceImplodingKitten') {
              kittenToInsert = { ...kittenToInsert, isFaceUp: true };
            }
            this.state.deck.splice(insertIndex, 0, kittenToInsert);
            this.endCurrentTurn();
          }
        }
        break;

      case 'FORCE_SKIP_TURN':
        if (this.state.status === 'playing') {
          this.state.pendingAction = null;
          this.state.interruptionPending = null;
          if (this.interruptionTimer) clearTimeout(this.interruptionTimer);

          this.state.currentTurnRemaining = 0;
          this.moveToNextPlayer(1);
        }
        break;

      case 'REORDER_HAND':
        if (
          data.actionData?.newOrder &&
          Array.isArray(data.actionData.newOrder)
        ) {
          const p = this.state.players.find((p) => p.id === data.playerId);
          if (p) {
            const newHand = [];
            for (const id of data.actionData.newOrder) {
              const card = p.hand.find((c) => c.id === id);
              if (card) newHand.push(card);
            }
            // Include any cards that might have been missed
            for (const card of p.hand) {
              if (!newHand.find((c) => c.id === card.id)) {
                newHand.push(card);
              }
            }
            p.hand = newHand;
          }
        }
        break;
    }

    // Broadcast the new state to everyone
    this.broadcast(JSON.stringify({ type: 'SYNC', state: this.state }));
  }

  // --- GAME LOGIC ---

  private startGame() {
    let deck = generateStandardDeck();
    const defuses: Card[] = [];

    deck = deck.filter((c) => {
      if (c.type === 'Defuse') {
        defuses.push(c);
        return false;
      }
      return c.type !== 'ExplodingKitten' && c.type !== 'ImplodingKitten';
    });

    deck = shuffle(deck);

    for (const player of this.state.players) {
      player.hand = [];
      const d = defuses.pop();
      if (d) player.hand.push(d);

      for (let i = 0; i < 4; i++) {
        const card = deck.pop();
        if (card) player.hand.push(card);
      }
    }

    const allKittens = generateStandardDeck().filter(
      (c) => c.type === 'ExplodingKitten' || c.type === 'ImplodingKitten'
    );
    const kittensNeeded = this.state.players.length - 1;
    // Prioritize ImplodingKitten if it exists, then fill with ExplodingKittens
    const imploding = allKittens.filter((c) => c.type === 'ImplodingKitten');
    const exploding = allKittens.filter((c) => c.type === 'ExplodingKitten');
    const selectedKittens = [...imploding, ...exploding].slice(
      0,
      kittensNeeded
    );

    deck.push(...selectedKittens);
    deck.push(...defuses);

    this.state.deck = shuffle(deck);
    this.state.discardPile = [];
    this.state.status = 'playing';
    this.state.currentPlayerIndex = 0;
    this.state.currentTurnRemaining = 1;
    this.state.winner = null;
  }

  private drawCard(playerId: string) {
    if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
      return;

    // TIDAK BISA DRAW JIKA ADA INTERUPSI PENDING
    if (this.state.interruptionPending) return;

    const player = this.state.players[this.state.currentPlayerIndex];
    player.isBlind = false;
    const drawnCard = this.state.deck.pop();
    if (!drawnCard) return;

    this.state.lastDrawnCard = drawnCard;

    if (drawnCard.type === 'ImplodingKitten') {
      if (drawnCard.isFaceUp) {
        player.isAlive = false;
        this.state.discardPile.push(drawnCard);
        player.hand.forEach((c) => this.state.discardPile.push(c));
        player.hand = [];
        this.endCurrentTurn();
      } else {
        this.state.pendingAction = {
          type: 'PlaceImplodingKitten',
          playerId: player.id,
          kitten: drawnCard
        };
      }
      return;
    }

    if (drawnCard.type === 'ExplodingKitten') {
      const hasStreakingKitten = player.hand.some(
        (c) => c.type === 'StreakingKitten'
      );
      if (hasStreakingKitten) {
        player.hand.push(drawnCard);
        this.endCurrentTurn();
        return;
      }

      const defuseIdx = player.hand.findIndex((c) => c.type === 'Defuse');
      if (defuseIdx > -1) {
        const [defuseCard] = player.hand.splice(defuseIdx, 1);
        this.state.discardPile.push(defuseCard);

        if (player.isBot) {
          const randomPos = Math.floor(
            Math.random() * (this.state.deck.length + 1)
          );
          this.state.deck.splice(randomPos, 0, drawnCard);
          this.endCurrentTurn();
        } else {
          this.state.pendingAction = {
            type: 'Defuse',
            playerId: player.id,
            kitten: drawnCard
          };
        }
      } else {
        player.isAlive = false;
        this.state.discardPile.push(drawnCard);
        player.hand.forEach((c) => this.state.discardPile.push(c));
        player.hand = [];
        this.endCurrentTurn();
      }
    } else {
      player.hand.push(drawnCard);
      this.endCurrentTurn();
    }
  }

  private playCards(playerId: string, cardIds: string[], targetId?: string) {
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const cardsToPlay = cardIds
      .map((id) => player.hand.find((c) => c.id === id))
      .filter((c): c is Card => c !== undefined);

    if (cardsToPlay.length !== cardIds.length) return;

    const isCatCard = (type: string) =>
      [
        'Tacocat',
        'Cattermelon',
        'HairyPotatoCat',
        'BeardCat',
        'RainbowRalphingCat',
        'FeralCat'
      ].includes(type);

    const isPair =
      cardsToPlay.length === 2 &&
      (cardsToPlay[0].type === cardsToPlay[1].type ||
        (cardsToPlay[0].type === 'FeralCat' &&
          isCatCard(cardsToPlay[1].type)) ||
        (cardsToPlay[1].type === 'FeralCat' && isCatCard(cardsToPlay[0].type)));

    const isSingle = cardsToPlay.length === 1;

    if (!isPair && !isSingle) return;

    const card = cardsToPlay[0];

    if (card.type === 'Nope') {
      // You can only play Nope if there is a pending interruption
      if (!this.state.interruptionPending) return;

      // Remove Nope from hand and put in discard pile
      this.removeCardsFromHandAndDiscard(player, cardsToPlay);

      // Update Nope status
      this.state.interruptionPending.nopeCount++;
      this.state.interruptionPending.timeoutAt = Date.now() + 5000;

      // Reset timer
      if (this.interruptionTimer) clearTimeout(this.interruptionTimer);
      this.interruptionTimer = setTimeout(
        () => this.resolveInterruption(),
        5000
      );
      return;
    }

    // For any other card, if it's not the player's turn, they can't play it
    if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
      return;

    if (this.state.pendingAction) return; // Cannot play normal cards if there's a pending action (like See The Future)

    // Defuse is not played via PLAY_CARDS usually, but just in case
    if (card.type === 'Defuse' || card.type === 'ExplodingKitten') return;

    this.removeCardsFromHandAndDiscard(player, cardsToPlay);

    // Actions that can be Noped
    this.state.interruptionPending = {
      cardIds,
      playerId,
      targetId,
      nopeCount: 0,
      timeoutAt: Date.now() + 5000
    };

    if (this.interruptionTimer) clearTimeout(this.interruptionTimer);
    this.interruptionTimer = setTimeout(() => this.resolveInterruption(), 5000);
  }

  private resolveInterruption() {
    if (!this.state.interruptionPending) return;

    const { cardIds, playerId, targetId, nopeCount } =
      this.state.interruptionPending;
    this.state.interruptionPending = null;

    // If Nope count is odd (1, 3, 5), the action is noped and does nothing.
    if (nopeCount % 2 !== 0) {
      this.broadcast(JSON.stringify({ type: 'SYNC', state: this.state }));
      return;
    }

    // Execute action
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const isPair = cardIds.length === 2;

    if (isPair) {
      if (targetId) this.stealRandomCard(playerId, targetId);
    } else {
      // Since the card was already removed, we can't look it up by ID easily in hand.
      // But we know its type from the discard pile.
      // Let's get the last card played from discard pile (or assume based on what was played)
      // Actually, we can just look at discard pile to find the card
      const card = this.state.discardPile.find((c) => c.id === cardIds[0]);
      if (!card) return;

      switch (card.type) {
        case 'Attack':
          this.moveToNextPlayer(2);
          break;
        case 'Skip':
          this.endCurrentTurn();
          break;
        case 'Shuffle':
          this.state.deck = shuffle(this.state.deck);
          break;
        case 'SeeTheFuture': {
          const peek = this.state.deck.slice(-3).reverse();
          this.state.pendingAction = {
            type: 'SeeTheFuture',
            cards: peek,
            playerId
          };
          break;
        }
        case 'AlterTheFuture': {
          const peek = this.state.deck.slice(-3).reverse();
          this.state.pendingAction = {
            type: 'AlterTheFuture',
            cards: peek,
            playerId
          };
          break;
        }
        case 'Favor':
          if (targetId) this.stealRandomCard(playerId, targetId);
          break;
        case 'Reverse':
          break;
        case 'TargetedAttack':
          if (targetId) {
            this.state.currentTurnRemaining = 0;
            const targetIdx = this.state.players.findIndex(
              (p) => p.id === targetId
            );
            if (targetIdx !== -1) {
              this.state.currentPlayerIndex = targetIdx;
              this.state.currentTurnRemaining = 2;
              this.checkWinCondition();
            }
          }
          break;
        case 'PersonalAttack':
          this.state.currentTurnRemaining += 3;
          break;
        case 'SuperSkip':
          this.state.currentTurnRemaining = 0;
          this.moveToNextPlayer(1);
          break;
        case 'DrawFromTheBottom': {
          const bottomCard = this.state.deck.shift();
          if (bottomCard) {
            if (bottomCard.type === 'ExplodingKitten') {
              // To MVP: we just push it back and do drawCard so explosion happens
              this.state.deck.unshift(bottomCard);
              this.drawCard(playerId);
            } else {
              player.hand.push(bottomCard);
              this.endCurrentTurn();
            }
          }
          break;
        }
        case 'SwapTopAndBottom': {
          if (this.state.deck.length > 1) {
            const top = this.state.deck.pop()!;
            const bottom = this.state.deck.shift()!;
            this.state.deck.push(bottom);
            this.state.deck.unshift(top);
          }
          break;
        }
        case 'CatomicBomb': {
          const kittens = this.state.deck.filter(
            (c) => c.type === 'ExplodingKitten'
          );
          const rest = shuffle(
            this.state.deck.filter((c) => c.type !== 'ExplodingKitten')
          );
          this.state.deck = [...rest, ...kittens];
          this.endCurrentTurn();
          break;
        }
        case 'CurseOfTheCatButt': {
          if (targetId) {
            const t = this.state.players.find((p) => p.id === targetId);
            if (t) {
              t.isBlind = true;
              t.hand = shuffle(t.hand); // blind players shuffle their hands
            }
          }
          break;
        }
        case 'Mark': {
          if (targetId) {
            const t = this.state.players.find((p) => p.id === targetId);
            if (t && t.hand.length > 0) {
              const randomIndex = Math.floor(Math.random() * t.hand.length);
              t.hand[randomIndex].isMarked = true;
            }
          }
          break;
        }
        case 'GarbageCollection': {
          const playersWithCards = this.state.players
            .filter((p) => p.isAlive && p.hand.length > 0)
            .map((p) => p.id);
          if (playersWithCards.length > 0) {
            this.state.pendingAction = {
              type: 'GarbageCollection',
              pendingPlayerIds: playersWithCards,
              submittedCards: []
            };
          }
          break;
        }
      }
    }

    this.broadcast(JSON.stringify({ type: 'SYNC', state: this.state }));
  }

  private removeCardsFromHandAndDiscard(player: Player, cardsToPlay: Card[]) {
    for (const card of cardsToPlay) {
      const idx = player.hand.findIndex((c: Card) => c.id === card.id);
      if (idx !== -1) {
        player.hand.splice(idx, 1);
        this.state.discardPile.push(card);
      }
    }
    this.checkExplodingKittens(player);
  }

  private endCurrentTurn() {
    if (this.state.currentTurnRemaining > 1) {
      this.state.currentTurnRemaining--;
    } else {
      this.moveToNextPlayer(1);
    }
  }

  private moveToNextPlayer(turns: number) {
    do {
      this.state.currentPlayerIndex =
        (this.state.currentPlayerIndex + 1) % this.state.players.length;
    } while (!this.state.players[this.state.currentPlayerIndex].isAlive);
    this.state.currentTurnRemaining = turns;
    this.checkWinCondition();
  }

  private convertToStoryMessage(message: string): string {
    if (message.endsWith('menarik kartu.')) {
      const name = message.replace(' menarik kartu.', '');
      const stories = [
        `Dengan keringat dingin, ${name} memberanikan diri menarik selembar kartu... Dan ia selamat!`,
        `${name} memejamkan mata erat-erat dan mencabut satu kartu. Fiuh!`,
        `${name} mengambil kartu dari dek dengan tangan gemetar...`,
        `Takdir berpihak pada ${name}! Satu kartu ditarik dengan aman.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith('meledak (Imploding Kitten)!')) {
      const name = message.replace(' meledak (Imploding Kitten)!', '');
      return `💥 DUARRR! ${name} tersedot lubang hitam dari Imploding Kitten dan hancur lebur!`;
    }
    if (message === 'Aksi DIBATALKAN (NOPED)!') {
      const stories = [
        `TIDAK BISA! Seekor Jackanope melompat dan membatalkan aksi tersebut! NOPED!`,
        `GAK BOLEH! Aksi barusan digagalkan secara kejam oleh kartu NOPE!`,
        `NOPE! Aksi tersebut hangus terbakar penolakan!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith('memainkan Pair!')) {
      const name = message.replace(' memainkan Pair!', '');
      return `👥 ${name} mengeluarkan sepasang kucing kembar untuk melancarkan rencana jahatnya!`;
    }
    if (message.includes('mengeksekusi Skip')) {
      const name = message.split(' mengeksekusi ')[0];
      const stories = [
        `💨 ${name} melompati gilirannya secepat kilat!`,
        `Jurus seribu bayang! ${name} kabur dan melempar gilirannya ke pemain berikutnya!`,
        `Kaburr! ${name} menggunakan kartu Skip untuk menghindari maut.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes('mengeksekusi Shuffle')) {
      const name = message.split(' mengeksekusi ')[0];
      const stories = [
        `🔄 ${name} mengocok dek dengan liar sampai semua kartu pusing!`,
        `Takdir diacak kembali! ${name} mengocok tumpukan kartu.`,
        `Dek diacak-acak oleh ${name} seperti sedang blender bumbu dapur!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes('mengeksekusi Attack')) {
      const name = message.split(' mengeksekusi ')[0];
      return `⚔️ SERANGAN! ${name} menyerang! Pemain berikutnya harus mengambil 2 giliran sekaligus!`;
    }
    if (message.includes('mengeksekusi TargetedAttack')) {
      const name = message.split(' mengeksekusi ')[0];
      return `🎯 SERANGAN BERPRESEISI! ${name} mengirimkan panda penendang selangkangan ke targetnya!`;
    }
    if (message.includes('mengeksekusi SeeTheFuture')) {
      const name = message.split(' mengeksekusi ')[0];
      return `🔮 ${name} menggunakan bola kristal untuk mengintip 3 kartu teratas dek...`;
    }
    if (message.includes('mengeksekusi AlterTheFuture')) {
      const name = message.split(' mengeksekusi ')[0];
      return `🧙‍♂️ ${name} merapal mantra Alter The Future untuk mengubah takdir dek!`;
    }
    if (message.endsWith('menjinakkan bom!')) {
      const name = message.replace(' menjinakkan bom!', '');
      const stories = [
        `🛠️ KABEL DIKAPOK! ${name} berhasil menjinakkan Exploding Kitten dengan Defuse!`,
        `Fiuh! ${name} selamat dari maut setelah menjinakkan bom tepat waktu!`,
        `Bom berhasil dilegitimasi! ${name} aman berkat kartu Defuse.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith('meledak!')) {
      const name = message.replace(' meledak!', '');
      const stories = [
        `💥 KABOOM! ${name} meledak menjadi serpihan debu kosmik! Dadah...`,
        `💥 DUARRR! ${name} hangus terbakar ledakan Exploding Kitten!`,
        `💥 RIP! ${name} tereliminasi akibat ledakan kucing pembawa bom!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes('mencuri kartu')) {
      const match = message.match(/(.+) mencuri kartu (.+) dari (.+)!/);
      if (match) {
        const stealer = match[1];
        const card = match[2];
        const target = match[3];
        const stories = [
          `🥷 Copet! ${stealer} menyelinap dan mencuri kartu ${card} dari tangan ${target}!`,
          `Tangan jahil ${stealer} berhasil merampas kartu ${card} milik ${target}!`,
          `💥 Aksi pencurian! ${stealer} mengambil kartu ${card} dari dompet ${target}!`
        ];
        return stories[Math.floor(Math.random() * stories.length)];
      }
    }
    if (message.includes('menarik kartu dari bawah')) {
      const name = message.split(' menarik kartu dari bawah')[0];
      return `🥪 ${name} memakan roti penakutnya dan menarik kartu paling bawah dek!`;
    }
    if (message.includes('menukar kartu atas dan bawah')) {
      const name = message.split(' menukar kartu atas dan bawah')[0];
      return `🔄 ${name} membalikkan takdir dek dengan menukar kartu paling atas dan paling bawah!`;
    }
    if (message.includes('mengeksekusi Favor')) {
      const name = message.split(' mengeksekusi ')[0];
      return `🥺 ${name} meminta belas kasihan (Favor) untuk mendapatkan kartu gratis!`;
    }
    if (message.includes('mengeksekusi Nope')) {
      const name = message.split(' mengeksekusi ')[0];
      return `🙅‍♂️ ${name} berteriak "NOPE!" untuk membatalkan aksi!`;
    }
    return message;
  }

  private logAction(message: string) {
    const timestamp = Date.now();
    const id = this.state.actionHistory.length + 1;
    const storyMessage = this.convertToStoryMessage(message);
    const log = { message: storyMessage, timestamp, id };
    this.state.actionLog = log;
    this.state.actionHistory.push(log);
  }

  private stealRandomCard(stealerId: string, targetId: string) {
    const target = this.state.players.find((p) => p.id === targetId);
    const stealer = this.state.players.find((p) => p.id === stealerId);
    if (target && stealer && target.hand.length > 0) {
      const randIdx = Math.floor(Math.random() * target.hand.length);
      const stolen = target.hand.splice(randIdx, 1)[0];
      stealer.hand.push(stolen);
      this.logAction(
        `${stealer.name} mencuri kartu ${stolen.name} dari ${target.name}!`
      );

      this.checkExplodingKittens(target);
      this.checkExplodingKittens(stealer);
    }
  }

  private checkExplodingKittens(player: Player) {
    const hasStreakingKitten = player.hand.some(
      (c) => c.type === 'StreakingKitten'
    );
    const explodingKittens = player.hand.filter(
      (c) => c.type === 'ExplodingKitten'
    );

    if (explodingKittens.length > 0 && !hasStreakingKitten) {
      // Must defuse one by one
      for (const kitten of explodingKittens) {
        const kIdx = player.hand.findIndex((c) => c.id === kitten.id);
        player.hand.splice(kIdx, 1);

        const defuseIdx = player.hand.findIndex((c) => c.type === 'Defuse');
        if (defuseIdx > -1) {
          const [defuseCard] = player.hand.splice(defuseIdx, 1);
          this.state.discardPile.push(defuseCard);

          if (player.isBot) {
            const randomPos = Math.floor(
              Math.random() * (this.state.deck.length + 1)
            );
            this.state.deck.splice(randomPos, 0, kitten);
          } else {
            this.state.pendingAction = {
              type: 'Defuse',
              playerId: player.id,
              kitten: kitten
            };
            return; // Only process one at a time via pending action
          }
        } else {
          player.isAlive = false;
          this.state.discardPile.push(kitten);
          player.hand.forEach((c) => this.state.discardPile.push(c));
          player.hand = [];
          this.checkWinCondition();
          return;
        }
      }
    }
  }

  private checkWinCondition() {
    const alivePlayers = this.state.players.filter((p) => p.isAlive);
    if (alivePlayers.length === 1) {
      this.state.status = 'finished';
      this.state.winner = alivePlayers[0];
    }
  }
}

export default {
  async fetch(request: Request, env: Env) {
    const isGameServerPresent = !!env.GameServer;
    const isIdFromNamePresent =
      env.GameServer && typeof env.GameServer.idFromName === 'function';
    const envKeys = Object.keys(env).join(', ');

    if (request.url.includes('/debug')) {
      return new Response(
        `Env Keys: ${envKeys} | GameServer present: ${isGameServerPresent} | has idFromName: ${isIdFromNamePresent}`
      );
    }

    return (
      (await routePartykitRequest(request, env)) ||
      new Response('Not found. Debug info: ' + envKeys, { status: 404 })
    );
  }
};
