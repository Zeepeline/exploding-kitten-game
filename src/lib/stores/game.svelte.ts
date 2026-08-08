import PartySocket from "partysocket";
import { SvelteMap, SvelteSet } from "svelte/reactivity";
import type { Card, CardType, GameState, Player } from "../types/game";
import { audio } from "../utils/audio";
import { createCard, generateStandardDeck, shuffle } from "../utils/deck";

export class GameStore {
  socket: PartySocket | null = null;
  localPlayerId: string | null = null;
  roomId: string | null = null;
  private botNopedHistory: SvelteSet<string> = new SvelteSet();
  private offlineInterruptionTimer: ReturnType<typeof setTimeout> | null = null;

  // Svelte 5 runes for reactive state
  state = $state<GameState>({
    deck: [],
    discardPile: [],
    players: [],
    currentPlayerIndex: 0,
    currentTurnRemaining: 1,
    status: "menu",
    gameMode: null,
    winner: null,
    pendingAction: null,
    lastDrawnCard: null,
    actionLog: null,
    actionHistory: [],
    playDirection: 1,
    interruptionPending: null,
    deadPlayerIds: [],
  });

  private logCounter = 0;

  private convertToStoryMessage(message: string): string {
    if (message.endsWith("menarik kartu.")) {
      const name = message.replace(" menarik kartu.", "");
      const stories = [
        `Dengan keringat dingin, ${name} memberanikan diri menarik selembar kartu... Dan ia selamat!`,
        `${name} memejamkan mata erat-erat dan mencabut satu kartu. Fiuh!`,
        `${name} mengambil kartu dari dek dengan tangan gemetar...`,
        `Takdir berpihak pada ${name}! Satu kartu ditarik dengan aman.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith("meledak (Imploding Kitten)!")) {
      const name = message.replace(" meledak (Imploding Kitten)!", "");
      return `💥 DUARRR! ${name} tersedot lubang hitam dari Imploding Kitten dan hancur lebur!`;
    }
    if (message === "Aksi DIBATALKAN (NOPED)!") {
      const stories = [
        `TIDAK BISA! Seekor Jackanope melompat dan membatalkan aksi tersebut! NOPED!`,
        `GAK BOLEH! Aksi barusan digagalkan secara kejam oleh kartu NOPE!`,
        `NOPE! Aksi tersebut hangus terbakar penolakan!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith("memainkan Pair!")) {
      const name = message.replace(" memainkan Pair!", "");
      return `👥 ${name} mengeluarkan sepasang kucing kembar untuk melancarkan rencana jahatnya!`;
    }
    if (message.includes("mengeksekusi Skip")) {
      const name = message.split(" mengeksekusi ")[0];
      const stories = [
        `💨 ${name} melompati gilirannya secepat kilat!`,
        `Jurus seribu bayang! ${name} kabur dan melempar gilirannya ke pemain berikutnya!`,
        `Kaburr! ${name} menggunakan kartu Skip untuk menghindari maut.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes("mengeksekusi Shuffle")) {
      const name = message.split(" mengeksekusi ")[0];
      const stories = [
        `🔄 ${name} mengocok dek dengan liar sampai semua kartu pusing!`,
        `Takdir diacak kembali! ${name} mengocok tumpukan kartu.`,
        `Dek diacak-acak oleh ${name} seperti sedang blender bumbu dapur!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes("mengeksekusi Attack")) {
      const name = message.split(" mengeksekusi ")[0];
      return `⚔️ SERANGAN! ${name} menyerang! Pemain berikutnya harus mengambil 2 giliran sekaligus!`;
    }
    if (message.includes("mengeksekusi TargetedAttack")) {
      const name = message.split(" mengeksekusi ")[0];
      return `🎯 SERANGAN BERPRESEISI! ${name} mengirimkan panda penendang selangkangan ke targetnya!`;
    }
    if (message.includes("mengeksekusi SeeTheFuture")) {
      const name = message.split(" mengeksekusi ")[0];
      return `🔮 ${name} menggunakan bola kristal untuk mengintip 3 kartu teratas dek...`;
    }
    if (message.includes("mengeksekusi AlterTheFuture")) {
      const name = message.split(" mengeksekusi ")[0];
      return `🧙‍♂️ ${name} merapal mantra Alter The Future untuk mengubah takdir dek!`;
    }
    if (message.endsWith("menjinakkan bom!")) {
      const name = message.replace(" menjinakkan bom!", "");
      const stories = [
        `🛠️ KABEL DIKAPOK! ${name} berhasil menjinakkan Exploding Kitten dengan Defuse!`,
        `Fiuh! ${name} selamat dari maut setelah menjinakkan bom tepat waktu!`,
        `Bom berhasil dilegitimasi! ${name} aman berkat kartu Defuse.`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.endsWith("meledak!")) {
      const name = message.replace(" meledak!", "");
      const stories = [
        `💥 KABOOM! ${name} meledak menjadi serpihan debu kosmik! Dadah...`,
        `💥 DUARRR! ${name} hangus terbakar ledakan Exploding Kitten!`,
        `💥 RIP! ${name} tereliminasi akibat ledakan kucing pembawa bom!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
    if (message.includes("mencuri kartu")) {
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
    if (message.includes("menarik kartu dari bawah")) {
      const name = message.split(" menarik kartu dari bawah")[0];
      return `🥪 ${name} memakan roti penakutnya dan menarik kartu paling bawah dek!`;
    }
    if (message.includes("menukar kartu atas dan bawah")) {
      const name = message.split(" menukar kartu atas dan bawah")[0];
      return `🔄 ${name} membalikkan takdir dek dengan menukar kartu paling atas dan paling bawah!`;
    }
    if (message.includes("mengeksekusi Favor")) {
      const name = message.split(" mengeksekusi ")[0];
      return `🥺 ${name} meminta belas kasihan (Favor) untuk mendapatkan kartu gratis!`;
    }
    if (message.includes("mengeksekusi Nope")) {
      const name = message.split(" mengeksekusi ")[0];
      return `🙅‍♂️ ${name} berteriak "NOPE!" untuk membatalkan aksi!`;
    }
    return message;
  }

  logAction(message: string) {
    const timestamp = Date.now();
    this.logCounter++;
    const storyMessage = this.convertToStoryMessage(message);
    const log = { message: storyMessage, timestamp, id: this.logCounter };
    this.state.actionLog = log;
    this.state.actionHistory = [...this.state.actionHistory, log];
  }

  constructor() {}

  // ============================
  // LOBBY & SETUP
  // ============================

  addPlayer(name: string, isBot: boolean = false) {
    if (this.state.status !== "lobby") return;

    if (this.state.gameMode === "online") {
      this.socket?.send(
        JSON.stringify({
          type: "ADD_PLAYER",
          name,
          isBot,
          playerId: isBot
            ? Math.random().toString(36).substring(2, 9)
            : this.localPlayerId,
        }),
      );
      return;
    }

    this.state.players.push({
      id: Math.random().toString(36).substring(2, 9),
      name,
      hand: [],
      isAlive: true,
      isBot,
    });
  }

  setGameMode(mode: "solo" | "hotseat" | "online", roomId?: string) {
    this.state.gameMode = mode;
    this.state.status = "lobby";
    if (typeof window !== "undefined") {
      // Intentionally left blank to avoid SvelteKit router conflict
    }
    this.state.players = []; // Reset players

    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }

    if (mode === "online") {
      this.roomId =
        roomId || Math.random().toString(36).substring(2, 6).toUpperCase();

      // Persist localPlayerId across reloads
      if (typeof window !== "undefined") {
        const storedId = sessionStorage.getItem("localPlayerId");
        if (storedId) {
          this.localPlayerId = storedId;
        } else {
          this.localPlayerId = Math.random().toString(36).substring(2, 9);
          sessionStorage.setItem("localPlayerId", this.localPlayerId);
        }
      } else {
        this.localPlayerId = Math.random().toString(36).substring(2, 9);
      }

      this.socket = new PartySocket({
        host: "exploding-kittens-party.irmintul.workers.dev", // Deployed Cloudflare Worker
        party: "game-server", // Maps to env.GameServer
        room: this.roomId,
      });

      this.socket.addEventListener("message", (e) => {
        const data = JSON.parse(e.data);
        if (data.type === "SYNC") {
          const wasPlaying = this.state.status === "playing";
          const oldIndex = this.state.currentPlayerIndex;
          const oldInterruption = this.state.interruptionPending;

          this.state = data.state;

          const isPlaying = this.state.status === "playing";
          const newIndex = this.state.currentPlayerIndex;

          if (isPlaying && this.state.players[0]?.id === this.localPlayerId) {
            // Jika ada aksi tertunda (seperti GarbageCollection) yang melibatkan bot
            if (this.state.pendingAction?.type === "GarbageCollection") {
              const pendingBotIds =
                this.state.pendingAction.pendingPlayerIds.filter((pid) => {
                  const p = this.state.players.find((x) => x.id === pid);
                  return p?.isBot;
                });

              if (pendingBotIds.length > 0) {
                // Pilih kartu acak untuk setiap bot
                pendingBotIds.forEach((botId) => {
                  const botPlayer = this.state.players.find(
                    (p) => p.id === botId,
                  );
                  if (botPlayer && botPlayer.hand.length > 0) {
                    const randomCardId =
                      botPlayer.hand[
                        Math.floor(Math.random() * botPlayer.hand.length)
                      ].id;
                    setTimeout(
                      () => {
                        this.resolvePendingAction({
                          playerId: botId,
                          garbageCardId: randomCardId,
                        });
                      },
                      1000 + Math.random() * 1000,
                    );
                  }
                });
              }
            }

            if (this.state.interruptionPending) {
              this.checkBotInterruptions();
            }

            // Jika giliran bot
            if (this.currentPlayer.isBot) {
              const interruptionJustEnded =
                oldInterruption !== null &&
                this.state.interruptionPending === null;
              if (
                !wasPlaying ||
                oldIndex !== newIndex ||
                interruptionJustEnded
              ) {
                this.triggerBotTurn();
              }
            }
          }
        }
      });
    }
  }

  startGame() {
    if (this.state.players.length < 2)
      throw new Error("Butuh minimal 2 pemain");

    if (this.state.gameMode === "online") {
      this.socket?.send(JSON.stringify({ type: "START_GAME" }));
      if (typeof window !== "undefined") {
        // Intentionally left blank to avoid SvelteKit router conflict
      }
      return;
    }

    // 1. Siapkan deck awal tanpa Defuse & Exploding Kittens
    let deck = generateStandardDeck();
    const defuses: Card[] = [];

    // Pisahkan Defuse
    deck = deck.filter((c) => {
      if (c.type === "Defuse") {
        defuses.push(c);
        return false;
      }
      return true;
    });

    // 2. Acak sisa kartu
    deck = shuffle(deck);

    // 3. Bagi kartu ke pemain (masing-masing 1 Defuse + 7 kartu lain = 8 kartu)
    this.state.players.forEach((p) => {
      p.hand = [];
      p.isAlive = true;

      // Kasih 1 Defuse
      if (defuses.length > 0) {
        p.hand.push(defuses.pop()!);
      }

      // Kasih 7 kartu acak
      for (let i = 0; i < 7; i++) {
        p.hand.push(deck.pop()!);
      }
    });

    // 4. Masukkan sisa Defuse ke dalam deck
    deck.push(...defuses);

    // 5. Masukkan Exploding Kittens (Jumlah Pemain - 1)
    const numKittens = this.state.players.length - 1;
    for (let i = 0; i < numKittens; i++) {
      deck.push(
        createCard(
          "ExplodingKitten",
          "Exploding Kitten",
          "BOOM! Kamu meledak!",
        ),
      );
    }

    // 6. Acak deck terakhir kali
    this.state.deck = shuffle(deck);
    this.state.discardPile = [];
    this.state.currentTurnRemaining = 1;
    this.state.playDirection = 1;
    this.state.pendingAction = null;

    // 8. Tentukan pemain pertama secara acak
    this.state.currentPlayerIndex = Math.floor(
      Math.random() * this.state.players.length,
    );

    this.state.deadPlayerIds = [];
    this.state.status = "playing";

    // Log aksi pertama
    this.logAction("Permainan Exploding Kittens dimulai!");

    if (typeof window !== "undefined") {
      // Intentionally left blank to avoid SvelteKit router conflict
    }
    this.state.winner = null;

    if (this.currentPlayer.isBot) {
      this.triggerBotTurn();
    }
    this.startBotChatter();
  }

  // ============================
  // GAMEPLAY ACTIONS
  // ============================

  get currentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex];
  }

  get localPlayer() {
    if (this.state.gameMode === "online" && this.localPlayerId) {
      return (
        this.state.players.find((p) => p.id === this.localPlayerId) ||
        this.currentPlayer
      );
    }
    if (this.state.gameMode === "solo") {
      // Di mode solo, pemain lokal selalu human (bukan bot)
      return this.state.players.find((p) => !p.isBot) || this.currentPlayer;
    }
    // Di mode hotseat, pemain lokal selalu pemain yang gilirannya aktif
    return this.currentPlayer;
  }

  // Mengakhiri giliran dengan mengambil kartu
  drawCard(playerId: string) {
    console.log(
      `[gameStore.drawCard] Called with playerId: ${playerId}, current status: ${this.state.status}`,
    );
    if (this.state.status !== "playing") return;

    console.log(
      `[gameStore.drawCard] currentPlayerIndex: ${this.state.currentPlayerIndex}, expected ID: ${this.state.players[this.state.currentPlayerIndex].id}`,
    );
    if (this.state.players[this.state.currentPlayerIndex].id !== playerId) {
      console.log(
        "[gameStore.drawCard] Aborted: Player ID does not match current player ID",
      );
      return;
    }

    if (this.state.interruptionPending) {
      console.log("[gameStore.drawCard] Aborted: Interruption Pending");
      return;
    }

    if (this.state.gameMode === "online") {
      console.log(
        "[gameStore.drawCard] Mode online: Sending DRAW_CARD to server",
      );
      this.socket?.send(JSON.stringify({ type: "DRAW_CARD", playerId }));
      return;
    }

    console.log("[gameStore.drawCard] Mode offline: Calling drawCardInternal");
    this.drawCardInternal(playerId);
  }

  private drawCardInternal(playerId: string) {
    console.log(
      `[gameStore.drawCardInternal] Called with playerId: ${playerId}`,
    );
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    if (this.state.deck.length === 0) {
      this.logAction(`${player.name} mengakhiri giliran karena dek habis.`);
      this.endCurrentTurn();
      return; 
    }

    const card = this.state.deck.pop();
    if (!card) return;

    this.logAction(`${player.name} menarik kartu.`);

    if (player.id === this.localPlayer.id) {
      this.state.lastDrawnCard = card;
    }

    if (card.type === "BarkingKitten") {
      const trapper = this.state.players.find(p => p.isAlive && p.id !== player.id && p.deployedBarkingKitten);
      if (trapper) {
        this.logAction(`${player.name} menarik Barking Kitten! Jebakan ${trapper.name} MELEDAK di wajah ${player.name}!`);
        trapper.deployedBarkingKitten = false;
        this.handleExplosion(player, card);
      } else {
        player.hand.push(card);
        this.endCurrentTurn();
      }
    } else if (card.type === "ImplodingKitten") {
      if (card.isFaceUp) {
        audio.playExplosion();
        this.logAction(`${player.name} meledak (Imploding Kitten)!`);
        player.isAlive = false;
        this.state.deadPlayerIds = this.state.deadPlayerIds || [];
        this.state.deadPlayerIds.push(player.id);
        this.state.discardPile.push(card);
        
        // Official Rule: If player dies with an Exploding Kitten in hand (from Streaking), it goes back to deck
        const explodingInHand = player.hand.filter(c => c.type === "ExplodingKitten");
        const otherCards = player.hand.filter(c => c.type !== "ExplodingKitten");
        this.state.discardPile.push(...otherCards);
        
        for (const ek of explodingInHand) {
          const randomPos = Math.floor(Math.random() * (this.state.deck.length + 1));
          this.state.deck.splice(randomPos, 0, ek);
          this.logAction(`1 Exploding Kitten rahasia kembali ke deck!`);
        }
        
        player.hand = [];
        this.checkWinCondition();
        if (this.state.status === "playing") this.endCurrentTurn();
      } else {
        if (player.isBot) {
          const randomPos = Math.floor(
            Math.random() * (this.state.deck.length + 1),
          );
          this.state.deck.splice(randomPos, 0, { ...card, isFaceUp: true });
          this.endCurrentTurn();
        } else {
          this.state.pendingAction = {
            type: "PlaceImplodingKitten",
            playerId: player.id,
            kitten: card,
          };
        }
      }
    } else if (card.type === "ExplodingKitten") {
      const hasStreakingKitten = player.hand.some(
        (c) => c.type === "StreakingKitten",
      );
      if (hasStreakingKitten) {
        player.hand.push(card);
        this.endCurrentTurn();
      } else {
        this.handleExplosion(player, card);
      }
    } else {
      player.hand.push(card);
      this.endCurrentTurn();
    }
  }

  // Memainkan kartu dari tangan
  playCards(playerId: string, cardIds: string[], targetId?: string) {
    if (this.state.status !== "playing") return;

    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    // Cari kartu
    const cardsToPlay: Card[] = [];
    for (const cid of cardIds) {
      const idx = player.hand.findIndex((c) => c.id === cid);
      if (idx !== -1) {
        cardsToPlay.push(player.hand[idx]);
      }
    }

    if (cardsToPlay.length !== cardIds.length) return; // Ada kartu yang tidak valid
    if (cardsToPlay.length === 0) return;

    // Resolusi Virtual untuk Clone
    let typeToPlay = cardsToPlay[0].type;
    if (typeToPlay === "Clone") {
      const topDiscard = this.state.discardPile[this.state.discardPile.length - 1];
      if (topDiscard) {
        typeToPlay = topDiscard.type;
      }
    }

    // Cek apakah Nope (atau Clone yang meniru Nope)
    if (typeToPlay === "Nope") {
      if (!this.state.interruptionPending) return; // Tidak ada yang bisa di-nope
    } else {
      // Bukan Nope, harus giliran sendiri
      if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
        return;
      if (this.state.pendingAction) return;
    }

    if (this.state.gameMode === "online") {
      this.socket?.send(
        JSON.stringify({ type: "PLAY_CARDS", playerId, cardIds, targetId }),
      );
      return;
    }

    // --- LOGIKA OFFLINE ---

    if (typeToPlay === "Nope") {
      this.removeCardsFromHandAndDiscard(player, cardsToPlay);
      this.state.interruptionPending!.nopeCount++;
      this.state.interruptionPending!.timeoutAt = Date.now() + 5000;

      // Reset timer offline
      if (this.offlineInterruptionTimer)
        clearTimeout(this.offlineInterruptionTimer);
      this.offlineInterruptionTimer = setTimeout(
        () => this.resolveInterruptionOffline(),
        5000,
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
      timeoutAt: Date.now() + 5000,
    };

    if (this.offlineInterruptionTimer)
      clearTimeout(this.offlineInterruptionTimer);
    this.offlineInterruptionTimer = setTimeout(
      () => this.resolveInterruptionOffline(),
      5000,
    );
    this.checkBotInterruptions();
  }

  private checkBotInterruptions() {
    if (!this.state.interruptionPending) return;

    const historyKey = `${this.state.interruptionPending.timeoutAt}_${this.state.interruptionPending.nopeCount}`;
    if (this.botNopedHistory.has(historyKey)) return;
    this.botNopedHistory.add(historyKey);

    const pending = this.state.interruptionPending;
    const botsWithNope = this.state.players.filter(
      (p) => p.isAlive && p.isBot && p.hand.some((c) => c.type === "Nope"),
    );

    for (const bot of botsWithNope) {
      const isTargeted =
        pending.targetId === bot.id ||
        (pending.targetId === undefined && pending.playerId !== bot.id);
      const chance = isTargeted ? 0.8 : 0.2;

      if (Math.random() < chance) {
        const nopeCard = bot.hand.find((c) => c.type === "Nope");
        if (nopeCard) {
          setTimeout(
            () => {
              if (
                this.state.interruptionPending?.timeoutAt ===
                  pending.timeoutAt &&
                this.state.interruptionPending.nopeCount === pending.nopeCount
              ) {
                this.playCards(bot.id, [nopeCard.id]);
              }
            },
            1000 + Math.random() * 2000,
          );
          break; // Only one bot tries to Nope at a time
        }
      }
    }
  }

  private removeCardsFromHandAndDiscard(player: Player, cardsToPlay: Card[]) {
    for (const card of cardsToPlay) {
      const idx = player.hand.findIndex((c) => c.id === card.id);
      player.hand.splice(idx, 1);
      this.state.discardPile.push(card);
    }
    this.checkExplodingKittens(player);
  }

  private checkExplodingKittens(player: Player) {
    const hasStreakingKitten = player.hand.some(
      (c) => c.type === "StreakingKitten",
    );
    const explodingKittens = player.hand.filter(
      (c) => c.type === "ExplodingKitten",
    );

    if (explodingKittens.length > 0 && !hasStreakingKitten) {
      for (const kitten of explodingKittens) {
        const kIdx = player.hand.findIndex((c) => c.id === kitten.id);
        player.hand.splice(kIdx, 1);
        this.handleExplosion(player, kitten);
      }
    }
  }

  private resolveInterruptionOffline() {
    if (!this.state.interruptionPending) return;

    const { cardIds, playerId, targetId, nopeCount } =
      this.state.interruptionPending;
    this.state.interruptionPending = null;

    if (nopeCount % 2 !== 0) {
      this.logAction("Aksi DIBATALKAN (NOPED)!");
      if (this.state.status === "playing" && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const isPair = cardIds.length === 2;
    if (isPair) {
      this.logAction(`${player.name} memainkan Pair!`);
      if (targetId) this.stealRandomCard(playerId, targetId);
      if (this.state.status === "playing" && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    let card = this.state.discardPile.find((c) => c.id === cardIds[0]);
    if (!card) {
      if (this.state.status === "playing" && this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
      return;
    }

    if (card.type === "Clone") {
      // The Clone card is now at the top of the discard pile.
      // The card it copies is right underneath it.
      const prevCard = this.state.discardPile[this.state.discardPile.length - 2];
      if (prevCard) {
        this.logAction(`${player.name} menggunakan Clone untuk meniru aksi ${prevCard.type}!`);
        card = { ...card, type: prevCard.type }; // Virtual mutation for switch logic
      } else {
        this.logAction(`Clone gagal karena tidak ada kartu di bawahnya.`);
        if (this.state.status === "playing" && this.currentPlayer.isBot) {
          this.triggerBotTurn();
        }
        return;
      }
    }

    this.logAction(`${player.name} mengeksekusi ${card.type}!`);

    switch (card.type) {
      case "Attack":
        this.moveToNextPlayer(2);
        break;
      case "Skip":
        this.endCurrentTurn();
        break;
      case "Shuffle":
        this.state.deck = shuffle(this.state.deck);
        audio.playShuffle();
        break;
      case "SeeTheFuture": {
        const peek = this.state.deck.slice(-3).reverse();
        this.state.pendingAction = {
          type: "SeeTheFuture",
          cards: peek,
          playerId,
        };
        break;
      }
      case "ShareTheFuture": {
        const peek = this.state.deck.slice(-3).reverse();
        this.logAction(`Share The Future: 1. ${peek[0]?.name || '-'} | 2. ${peek[1]?.name || '-'} | 3. ${peek[2]?.name || '-'}`);
        this.state.pendingAction = {
          type: "ShareTheFuture",
          cards: peek,
          playerId,
        };
        break;
      }
      case "AlterTheFuture": {
        const peek = this.state.deck.slice(-3).reverse();
        this.state.pendingAction = {
          type: "AlterTheFuture",
          cards: peek,
          playerId,
        };
        break;
      }
      case "DigDeeper": {
        const topCard = this.state.deck.slice(-1)[0];
        if (topCard) {
          this.state.pendingAction = {
            type: "DigDeeper",
            card: topCard,
            playerId,
          };
        }
        break;
      }
      case "Bury": {
        const topCard = this.state.deck.pop();
        if (topCard) {
          this.state.pendingAction = {
            type: "Bury",
            card: topCard,
            playerId,
          };
        }
        break;
      }
      case "BarkingKitten": {
        const victim = this.state.players.find((p) => p.isAlive && p.id !== playerId && p.hand.some((c) => c.type === 'BarkingKitten'));
        if (victim) {
           this.logAction(`${victim.name} juga memegang Barking Kitten! BARKING KITTEN MELEDAK di wajah ${victim.name}!`);
           const barkingCard = victim.hand.find((c) => c.type === 'BarkingKitten')!;
           victim.hand.splice(victim.hand.findIndex((c) => c.id === barkingCard.id), 1);
           
           // victim is out-of-turn, but handleExplosion will handle it.
           this.handleExplosion(victim, barkingCard);
        } else {
           this.logAction(`${player.name} menyebarkan jebakan Barking Kitten!`);
           player.deployedBarkingKitten = true;
        }
        if (this.state.status === "playing" && this.currentPlayer.isBot) {
          this.triggerBotTurn();
        }
        break;
      }
      case "Favor":
        if (targetId) this.stealRandomCard(playerId, targetId);
        break;
      case "Reverse":
        this.state.playDirection *= -1;
        this.endCurrentTurn();
        break;
      case "TargetedAttack":
        if (targetId) {
          this.state.currentTurnRemaining = 0;
          const targetIdx = this.state.players.findIndex(
            (p) => p.id === targetId,
          );
          if (targetIdx !== -1) {
            const target = this.state.players[targetIdx];
            if (target.isBot) {
              this.sendEmote(target.id, "TIDAAAK!");
            }
            this.state.currentPlayerIndex = targetIdx;
            this.state.currentTurnRemaining = 2;
            this.checkWinCondition();
            if (this.state.status === "playing" && this.currentPlayer.isBot) {
              this.triggerBotTurn();
            }
          }
        }
        break;
      case "PersonalAttack":
        this.state.currentTurnRemaining += 3;
        break;
      case "SuperSkip":
        this.state.currentTurnRemaining = 0;
        this.moveToNextPlayer();
        break;
      case "DrawFromTheBottom": {
        const bottomCard = this.state.deck.shift();
        if (bottomCard) {
          this.logAction(
            `${this.currentPlayer.name} menarik kartu dari bawah.`,
          );
          if (bottomCard.type === "ImplodingKitten") {
            if (bottomCard.isFaceUp) {
              audio.playExplosion();
              this.logAction(
                `${this.currentPlayer.name} meledak (Imploding Kitten)!`,
              );
              this.currentPlayer.isAlive = false;
              this.state.deadPlayerIds = this.state.deadPlayerIds || [];
              this.state.deadPlayerIds.push(this.currentPlayer.id);
              this.state.discardPile.push(bottomCard);
              this.state.discardPile.push(...this.currentPlayer.hand);
              this.currentPlayer.hand = [];
              this.checkWinCondition();
              if (this.state.status === "playing") this.endCurrentTurn();
            } else {
              if (this.currentPlayer.isBot) {
                const randomPos = Math.floor(
                  Math.random() * (this.state.deck.length + 1),
                );
                this.state.deck.splice(randomPos, 0, {
                  ...bottomCard,
                  isFaceUp: true,
                });
                this.endCurrentTurn();
              } else {
                this.state.pendingAction = {
                  type: "PlaceImplodingKitten",
                  playerId: this.currentPlayer.id,
                  kitten: bottomCard,
                };
              }
            }
          } else if (bottomCard.type === "ExplodingKitten") {
            const hasStreakingKitten = this.currentPlayer.hand.some(
              (c) => c.type === "StreakingKitten",
            );
            if (hasStreakingKitten) {
              this.currentPlayer.hand.push(bottomCard);
              this.endCurrentTurn();
            } else {
              this.handleExplosion(this.currentPlayer, bottomCard);
            }
          } else {
            this.currentPlayer.hand.push(bottomCard);
            this.endCurrentTurn();
          }
        }
        break;
      }
      case "SwapTopAndBottom": {
        if (this.state.deck.length > 1) {
          const top = this.state.deck.pop()!;
          const bottom = this.state.deck.shift()!;
          this.state.deck.push(bottom);
          this.state.deck.unshift(top);
        }
        break;
      }
      case "CurseOfTheCatButt":
        if (targetId) {
          const target = this.state.players.find((p) => p.id === targetId);
          if (target) {
            target.isBlind = true;
            target.hand = shuffle(target.hand);
            this.logAction(
              `${player.name} menggunakan Curse of the Cat Butt pada ${target.name}!`,
            );
          }
        }
        break;
      case "Mark":
        if (targetId) {
          const target = this.state.players.find((p) => p.id === targetId);
          if (target && target.hand.length > 0) {
            const unMarkedCards = target.hand.filter((c) => !c.isMarked);
            if (unMarkedCards.length > 0) {
              const randomCard =
                unMarkedCards[Math.floor(Math.random() * unMarkedCards.length)];
              randomCard.isMarked = true;
              this.logAction(
                `${player.name} menandai 1 kartu milik ${target.name}!`,
              );
            }
          }
        }
        break;
      case "CatomicBomb": {
        const kittens = this.state.deck.filter(
          (c) => c.type === "ExplodingKitten",
        );
        const rest = shuffle(
          this.state.deck.filter((c) => c.type !== "ExplodingKitten"),
        );
        this.state.deck = [...rest, ...kittens]; // kittens at the top
        this.endCurrentTurn(); // Ends turn without drawing
        break;
      }
      case "GarbageCollection": {
        const playersWithCards = this.state.players.filter(
          (p) => p.isAlive && p.hand.length > 0,
        );

        if (playersWithCards.length > 0) {
          this.state.pendingAction = {
            type: "GarbageCollection",
            pendingPlayerIds: playersWithCards.map((p) => p.id),
            submittedCards: [],
          };

          // Biarkan bot otomatis memilih kartu
          setTimeout(() => {
            if (this.state.pendingAction?.type !== "GarbageCollection") return;

            playersWithCards.forEach((p) => {
              if (p.isBot) {
                const randCard =
                  p.hand[Math.floor(Math.random() * p.hand.length)];
                this.resolvePendingAction({
                  playerId: p.id,
                  garbageCardId: randCard.id,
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

    if (this.state.status === "playing" && this.currentPlayer.isBot) {
      this.triggerBotTurn();
    }
  }

  resolvePendingAction(actionData?: {
    playerId?: string;
    reorderedCards?: Card[];
    garbageCardId?: string;
    index?: number;
    keepCard?: boolean;
  }) {
    if (!this.state.pendingAction) return;

    const pid = actionData?.playerId || this.localPlayer.id;

    if (this.state.gameMode === "online") {
      this.socket?.send(
        JSON.stringify({
          type: "RESOLVE_PENDING",
          playerId: pid,
          actionData,
        }),
      );
      return;
    }

    if (this.state.pendingAction.type === "GarbageCollection") {
      if (!actionData?.garbageCardId) return;

      const pIdx = this.state.players.findIndex((p) => p.id === pid);
      if (pIdx === -1) return;
      const player = this.state.players[pIdx];

      const cIdx = player.hand.findIndex(
        (c) => c.id === actionData.garbageCardId,
      );
      if (cIdx !== -1) {
        const [card] = player.hand.splice(cIdx, 1);
        this.state.pendingAction.submittedCards.push(card);
      }

      this.state.pendingAction.pendingPlayerIds =
        this.state.pendingAction.pendingPlayerIds.filter((id) => id !== pid);

      if (this.state.pendingAction.pendingPlayerIds.length === 0) {
        this.state.deck.push(...this.state.pendingAction.submittedCards);
        this.state.deck = shuffle(this.state.deck);
        this.state.pendingAction = null;
        this.logAction(
          `Semua pemain telah mengembalikan 1 kartu ke dek. Dek diacak.`,
        );
        if (this.state.status === "playing" && this.currentPlayer.isBot) {
          this.triggerBotTurn();
        }
      }
      return;
    }

    const action = this.state.pendingAction;
    this.state.pendingAction = null;

    if (action.type === "AlterTheFuture") {
      if (actionData && Array.isArray(actionData.reorderedCards)) {
        const count = action.cards.length;
        for (let i = 0; i < count; i++) {
          this.state.deck.pop();
        }
        const newArrangement: Card[] = actionData.reorderedCards;
        for (let i = newArrangement.length - 1; i >= 0; i--) {
          this.state.deck.push(newArrangement[i]);
        }
      }
    } else if (action.type === "DigDeeper") {
      const pIdx = this.state.players.findIndex((p) => p.id === pid);
      if (pIdx !== -1) {
        if (actionData?.keepCard) {
          // Keep the top card (already popped in action.card)
          this.state.players[pIdx].hand.push(action.card);
          this.state.deck.pop(); // Remove it from deck since they kept it
          this.logAction(`${this.state.players[pIdx].name} menggali dalam dan mengambil kartu teratas.`);
          this.checkExplodingKittens(this.state.players[pIdx]);
        } else {
          // Put it back and draw the next one
          const nextCard = this.state.deck[this.state.deck.length - 2];
          if (nextCard) {
            this.state.players[pIdx].hand.push(nextCard);
            this.state.deck.splice(this.state.deck.length - 2, 1); // Remove the next card
            this.logAction(`${this.state.players[pIdx].name} mengembalikan kartu teratas dan mengambil kartu di bawahnya.`);
            this.checkExplodingKittens(this.state.players[pIdx]);
          }
        }
        // Dig Deeper counts as a draw, so it ends the turn!
        this.endCurrentTurn();
      }
    } else if (action.type === "Bury") {
      // action.card was already popped in resolveInterruptionOffline
      const insertIndex = actionData?.index ?? Math.floor(Math.random() * (this.state.deck.length + 1));
      this.state.deck.splice(insertIndex, 0, action.card);
      this.logAction(`Kartu telah dikubur (Bury) kembali ke dalam deck.`);
    }
  }

  resolveDefuse(index: number) {
    if (
      this.state.pendingAction?.type !== "Defuse" &&
      this.state.pendingAction?.type !== "PlaceImplodingKitten"
    )
      return;

    if (this.state.gameMode === "online") {
      this.resolvePendingAction({ index });
      return;
    }

    const { kitten } = this.state.pendingAction as {
      type: string;
      playerId: string;
      kitten: Card;
    };
    let kittenToInsert = kitten;
    if (this.state.pendingAction.type === "PlaceImplodingKitten") {
      kittenToInsert = { ...kitten, isFaceUp: true };
    }
    this.state.deck.splice(index, 0, kittenToInsert);
    this.state.pendingAction = null;
    this.endCurrentTurn();
  }

  private stealRandomCard(playerId: string, targetId: string) {
    const player = this.state.players.find((p) => p.id === playerId);
    const target = this.state.players.find((p) => p.id === targetId);
    if (!player || !target) return;

    if (target && target.hand.length > 0) {
      const randomIndex = Math.floor(Math.random() * target.hand.length);
      const [stolenCard] = target.hand.splice(randomIndex, 1);
      player.hand.push(stolenCard);
      this.logAction(
        `${player.name} mencuri kartu ${stolenCard.name} dari ${target.name}!`,
      );
      if (target.isBot) {
        this.sendEmote(target.id, "AMPUN BANG!");
      } else if (player.isBot) {
        this.sendEmote(player.id, "MANTAP!");
      }
      this.checkExplodingKittens(player);
    }
  }

  // ============================
  // INTERNAL LOGIC
  // ============================

  private handleExplosion(player: Player, kitten: Card) {
    const isCurrentPlayer = player.id === this.currentPlayer.id;
    const defuseIndex = player.hand.findIndex((c) => c.type === "Defuse");
    
    if (defuseIndex !== -1) {
      // Punya defuse, selamat
      const [defuse] = player.hand.splice(defuseIndex, 1);
      this.state.discardPile.push(defuse);
      this.logAction(`${player.name} menjinakkan bom!`);
      if (player.isBot) {
        this.sendEmote(player.id, "FIUH! SELAMAT!");
      }

      if (kitten.type === "BarkingKitten") {
        this.state.discardPile.push(kitten); // BarkingKitten is discarded if defused
        if (isCurrentPlayer) this.endCurrentTurn();
      } else {
        if (player.isBot) {
          // Bot otomatis menaruh di tempat acak
          const randomPos = Math.floor(
            Math.random() * (this.state.deck.length + 1),
          );
          this.state.deck.splice(randomPos, 0, kitten);
          if (isCurrentPlayer) this.endCurrentTurn();
        } else {
          // Player manual memilih
          this.state.pendingAction = {
            type: "Defuse",
            playerId: player.id,
            kitten: kitten,
          };
        }
      }
    } else {
      // Meledak dan mati
      audio.playExplosion();
      this.logAction(`${player.name} meledak!`);
      if (player.isBot) {
        this.sendEmote(player.id, "TIDAAAK! AKU MELEDAK!");
      } else {
        // Bot menertawakan pemain yang mati
        this.state.players.forEach(p => {
          if (p.isBot && p.isAlive && p.id !== player.id && Math.random() > 0.3) {
            setTimeout(() => this.sendEmote(p.id, "HAHAHA!"), Math.random() * 1000);
          }
        });
      }
      player.isAlive = false;
      this.state.deadPlayerIds = this.state.deadPlayerIds || [];
      this.state.deadPlayerIds.push(player.id);
      this.state.discardPile.push(kitten); // Buang kitten yang membunuh
      
      // Buang semua kartunya, KECUALI Exploding Kitten yang ada di tangan (karena Streaking)
      const explodingInHand = player.hand.filter(c => c.type === "ExplodingKitten");
      const otherCards = player.hand.filter(c => c.type !== "ExplodingKitten");
      this.state.discardPile.push(...otherCards);
      
      for (const ek of explodingInHand) {
        const randomPos = Math.floor(Math.random() * (this.state.deck.length + 1));
        this.state.deck.splice(randomPos, 0, ek);
        this.logAction(`1 Exploding Kitten rahasia kembali ke deck!`);
      }
      
      player.hand = [];

      this.checkWinCondition();
      if (this.state.status === "playing" && isCurrentPlayer) {
        this.endCurrentTurn(); // Move to next player if dead and it was their turn
      }
    }
  }

  private endCurrentTurn() {
    // Kurangi giliran. Jika pemain sudah mati, langsung paksa ke 0 agar ganti pemain.
    if (!this.currentPlayer.isAlive) {
      this.state.currentTurnRemaining = 0;
    } else {
      this.state.currentTurnRemaining -= 1;
    }

    if (this.state.currentTurnRemaining <= 0) {
      this.moveToNextPlayer();
    }

    if (this.state.status === "playing") {
      if (this.checkDeadlock()) {
         this.logAction("DEADLOCK! Tidak ada pemain yang bisa bergerak. Permainan seri!");
         this.state.status = "finished";
         this.state.winner = null;
         return;
      }
      
      // Jika masih ada giliran atau sudah ganti ke bot
      if (this.currentPlayer.isBot) {
        this.triggerBotTurn();
      }
    }
  }

  private checkDeadlock(): boolean {
    if (this.state.deck.length > 0) return false;

    const actionCards = [
      "Attack", "TargetedAttack", "PersonalAttack", "Skip", "SuperSkip", "Reverse",
      "Shuffle", "Favor", "SeeTheFuture", "AlterTheFuture", "CatomicBomb",
      "GarbageCollection", "SwapTopAndBottom", "DrawFromTheBottom",
      "BarkingKitten", "Mark", "CurseOfTheCatButt"
    ];

    for (const p of this.state.players) {
      if (!p.isAlive) continue;
      
      // Ada kartu aksi?
      if (p.hand.some(c => actionCards.includes(c.type))) return false;

      // Ada pasang kartu? (untuk mencuri)
      const counts: Record<string, number> = {};
      for (const c of p.hand) {
        if (["ExplodingKitten", "ImplodingKitten", "StreakingKitten"].includes(c.type)) continue;
        counts[c.type] = (counts[c.type] || 0) + 1;
        if (counts[c.type] >= 2) return false; // Found a pair
      }
    }
    
    return true; // Deadlock
  }

  forceSkipTurn() {
    this.logAction(`Developer Mode: Turn dipaksa lewati.`);
    if (this.state.gameMode === "online") {
      this.socket?.send(JSON.stringify({ type: "FORCE_SKIP_TURN" }));
    } else {
      this.state.pendingAction = null;
      this.state.interruptionPending = null;
      if (this.offlineInterruptionTimer)
        clearTimeout(this.offlineInterruptionTimer);
      this.state.currentTurnRemaining = 0;
      this.moveToNextPlayer();
    }
  }

  reorderHand(cardIds: string[]) {
    if (this.state.gameMode === "online") {
      this.socket?.send(
        JSON.stringify({
          type: "REORDER_HAND",
          playerId: this.localPlayer.id,
          actionData: { newOrder: cardIds },
        }),
      );
    } else {
      const p = this.state.players.find((p) => p.id === this.localPlayer.id);
      if (p) {
        const newHand = [];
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

  private moveToNextPlayer(turns: number = 1) {
    // Lanjut ke pemain berikutnya (yang belum mati)
    // Jika karena alasan HMR state sebelumnya error (NaN), reset ke 0
    if (isNaN(this.state.currentPlayerIndex)) {
      this.state.currentPlayerIndex = 0;
    }

    do {
      const direction = this.state.playDirection || 1;
      let nextIndex = this.state.currentPlayerIndex + direction;
      if (nextIndex >= this.state.players.length) {
        nextIndex = 0;
      } else if (nextIndex < 0) {
        nextIndex = this.state.players.length - 1;
      }
      this.state.currentPlayerIndex = nextIndex;
    } while (!this.state.players[this.state.currentPlayerIndex].isAlive);

    // Reset jumlah giliran (default 1)
    this.state.currentTurnRemaining = turns;

    // Cek kondisi menang
    this.checkWinCondition();

    // Opsional: Jika pemain selanjutnya adalah BOT, trigger AI
    if (this.state.status === "playing" && this.currentPlayer.isBot) {
      this.triggerBotTurn();
    }
  }

  private checkWinCondition() {
    const alivePlayers = this.state.players.filter((p) => p.isAlive);
    if (alivePlayers.length === 1) {
      this.state.status = "finished";
      this.state.winner = alivePlayers[0];
    }
  }

  // ============================
  // QUICKCHAT / EMOTE LOGIC
  // ============================
  
  private chatterInterval: ReturnType<typeof setInterval> | null = null;
  private readonly botChatterMsgs = [
    "HAHAHA!", "HMM...", "EZ!", "PANIK GA?", "SABAR DULU!", "GGWP!", "HOKI DOANG!", "GA TAKUT!", "UPS!"
  ];

  startBotChatter() {
    this.stopBotChatter();
    this.chatterInterval = setInterval(() => {
      if (this.state.status !== "playing") {
         this.stopBotChatter();
         return;
      }
      const aliveBots = this.state.players.filter(p => p.isAlive && p.isBot);
      if (aliveBots.length === 0) return;
      
      // 30% chance every 8 seconds
      if (Math.random() < 0.3) {
        const randomBot = aliveBots[Math.floor(Math.random() * aliveBots.length)];
        if (!randomBot.activeEmote) {
           const randomMsg = this.botChatterMsgs[Math.floor(Math.random() * this.botChatterMsgs.length)];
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
    if (this.state.gameMode === "online") {
      this.socket?.send(
        JSON.stringify({
          type: "SEND_EMOTE",
          playerId,
          actionData: { text },
        }),
      );
    }
    const player = this.state.players.find((p) => p.id === playerId);
    if (player) {
      // Set the emote text and expiration
      player.activeEmote = { text, expiresAt: Date.now() + 3000 };
      
      // Clear after 3 seconds
      setTimeout(() => {
        if (player.activeEmote?.text === text) {
          player.activeEmote = undefined;
        }
      }, 3000);
    }
  }

  // ============================
  // DEBUG / DEV MENU LOGIC
  // ============================

  debugSpawnCard(playerId: string, cardType: CardType) {
    if (this.state.status !== "playing") return;
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;
    
    const newCard: Card = {
      id: crypto.randomUUID(),
      type: cardType,
      name: cardType,
      description: "Spawned from Dev Menu",
      isFaceUp: false,
    };
    
    player.hand.push(newCard);
    this.logAction(`[DEV] Memanggil kartu ${cardType} ke tangan ${player.name}.`);
  }

  debugForceTurn(playerId: string) {
    if (this.state.status !== "playing") return;
    const targetIdx = this.state.players.findIndex((p) => p.id === playerId);
    if (targetIdx !== -1) {
      this.state.currentPlayerIndex = targetIdx;
      this.state.currentTurnRemaining = 1;
      this.state.interruptionPending = null;
      this.state.pendingAction = null;
      
      if (this.botTimeoutId) {
        clearTimeout(this.botTimeoutId);
        this.botTimeoutId = null;
      }
      
      this.logAction(`[DEV] Memaksa giliran berpindah ke ${this.state.players[targetIdx].name}.`);
    }
  }

  // ============================
  // BOT LOGIC (MVP)
  // ============================

  private botTimeoutId: ReturnType<typeof setTimeout> | null = null;

  private triggerBotTurn() {
    console.log(
      `[triggerBotTurn] Called. status=${this.state.status}, currentPlayer=${this.currentPlayer?.name}, isAlive=${this.currentPlayer?.isAlive}, isBot=${this.currentPlayer?.isBot}`,
    );

    // Delay sedikit agar terasa natural
    this.botTimeoutId = setTimeout(() => {
      console.log(
        `[triggerBotTurn:setTimeout] status=${this.state.status}, isAlive=${this.currentPlayer?.isAlive}, isBot=${this.currentPlayer?.isBot}`,
      );

      if (this.state.status !== "playing") return;
      if (!this.currentPlayer?.isAlive || !this.currentPlayer?.isBot) return;

      console.log(
        `[triggerBotTurn:setTimeout] gameMode=${this.state.gameMode}, hostId=${this.state.players[0]?.id}, localId=${this.localPlayerId}`,
      );

      // Di mode online, hanya pemain pertama (host) yang menjalankan AI agar tidak bertabrakan
      if (
        this.state.gameMode === "online" &&
        this.state.players[0]?.id !== this.localPlayerId
      ) {
        return;
      }

      console.log(
        `[triggerBotTurn:setTimeout] Host matched! Executing bot logic.`,
      );

      // Selesaikan aksi pending (seperti SeeTheFuture) SEBELUM melakukan hal lain
      if (
        this.state.pendingAction &&
        "playerId" in this.state.pendingAction &&
        this.state.pendingAction.playerId === this.currentPlayer.id
      ) {
        try {
          if (this.state.pendingAction.type === "AlterTheFuture") {
            const shuffled = shuffle(this.state.pendingAction.cards);
            this.resolvePendingAction({ reorderedCards: shuffled });
          } else {
            this.resolvePendingAction();
          }
        } catch (e) {
          console.error("Bot failed to resolve pending action:", e);
          this.state.pendingAction = null;
        }

        // Panggil AI lagi jika belum selesai gilirannya
        if (this.state.currentTurnRemaining > 0) {
          setTimeout(() => this.triggerBotTurn(), 1000);
        }
        return;
      }

      const hand = this.currentPlayer.hand;
      const playAction = Math.random() > 0.4; // 60% chance to play an action

      if (playAction) {
        // Cari kartu aksi yang bisa dimainkan
        const actionableCards = hand.filter((c) =>
          [
            "Attack",
            "TargetedAttack",
            "PersonalAttack",
            "Skip",
            "SuperSkip",
            "Reverse",
            "Shuffle",
            "Favor",
            "SeeTheFuture",
            "AlterTheFuture",
            "CatomicBomb",
            "GarbageCollection",
            "SwapTopAndBottom",
            "DrawFromTheBottom",
          ].includes(c.type),
        );

        if (actionableCards.length > 0) {
          const cardToPlay =
            actionableCards[Math.floor(Math.random() * actionableCards.length)];

          // Bot emotes based on card played
          if (["Attack", "TargetedAttack", "PersonalAttack", "CatomicBomb"].includes(cardToPlay.type)) {
             this.sendEmote(this.currentPlayer.id, "RASAKAN INI!");
          } else if (["SeeTheFuture", "AlterTheFuture"].includes(cardToPlay.type)) {
             this.sendEmote(this.currentPlayer.id, "HMM...");
          } else if (cardToPlay.type === "Favor") {
             this.sendEmote(this.currentPlayer.id, "MINTA DONG!");
          } else if (cardToPlay.type === "Skip" || cardToPlay.type === "SuperSkip") {
             this.sendEmote(this.currentPlayer.id, "BYE!");
          } else if (cardToPlay.type === "Shuffle") {
             this.sendEmote(this.currentPlayer.id, "KARTU BUSUK!");
          }

          let targetId: string | undefined = undefined;
          if (
            cardToPlay.type === "Favor" ||
            cardToPlay.type === "TargetedAttack"
          ) {
            const validTargets = this.state.players.filter(
              (p) =>
                p.id !== this.currentPlayer.id &&
                p.isAlive &&
                p.hand.length > 0,
            );
            if (validTargets.length > 0) {
              targetId =
                validTargets[Math.floor(Math.random() * validTargets.length)]
                  .id;
            } else {
              // Tidak ada target, lewati dan ambil kartu
              this.drawCard(this.currentPlayer.id);
              return;
            }
          }

          this.playCards(this.currentPlayer.id, [cardToPlay.id], targetId);

          // Pengecekan AI selanjutnya diserahkan ke sistem saat SYNC atau resolveInterruption
          return;
        }

        // Coba mainkan sepasang kartu (Pair)
        const typeCounts = new SvelteMap<string, string[]>();
        for (const c of hand) {
          if (["Defuse", "ExplodingKitten"].includes(c.type)) continue;
          if (!typeCounts.has(c.type)) typeCounts.set(c.type, []);
          typeCounts.get(c.type)!.push(c.id);
        }

        for (const [, ids] of typeCounts.entries()) {
          if (ids.length >= 2) {
            const validTargets = this.state.players.filter(
              (p) =>
                p.id !== this.currentPlayer.id &&
                p.isAlive &&
                p.hand.length > 0,
            );
            if (validTargets.length > 0) {
              const targetId =
                validTargets[Math.floor(Math.random() * validTargets.length)]
                  .id;
              this.playCards(this.currentPlayer.id, [ids[0], ids[1]], targetId);
              this.triggerBotTurn(); // Memainkan pair tidak mengakhiri giliran
              return;
            }
          }
        }
      }

      // Jika tidak main kartu (atau gagal main), akhiri dengan mengambil kartu
      if (Math.random() > 0.7) {
        const randomEmotes = ["EZ!", "SABAR DULU!", "HMM...", "GA TAKUT!"];
        this.sendEmote(this.currentPlayer.id, randomEmotes[Math.floor(Math.random() * randomEmotes.length)]);
      }
      this.drawCard(this.currentPlayer.id);
    }, 2500); // 2.5 detik
  }
}

// Singleton store instance export with HMR persistence
const getGlobalStore = () => {
  if (typeof window !== "undefined") {
    const globalWindow = window as unknown as { __gameStore: GameStore };
    if (!globalWindow.__gameStore) {
      globalWindow.__gameStore = new GameStore();
    }
    return globalWindow.__gameStore;
  }
  return new GameStore();
};

export const gameStore = getGlobalStore();
