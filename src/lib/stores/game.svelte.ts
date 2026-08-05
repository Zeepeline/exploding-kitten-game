import { generateStandardDeck, shuffle, createCard } from '../utils/deck';
import type { Card, GameState, Player } from '../types/game';

export class GameStore {
  // Svelte 5 runes for reactive state
  state = $state<GameState>({
    deck: [],
    discardPile: [],
    players: [],
    currentPlayerIndex: 0,
    status: 'lobby',
    winner: null,
  });

  constructor() {}

  // ============================
  // LOBBY & SETUP
  // ============================

  addPlayer(name: string, isBot: boolean = false) {
    if (this.state.status !== 'lobby') return;
    this.state.players.push({
      id: Math.random().toString(36).substring(2, 9),
      name,
      hand: [],
      isAlive: true,
      isBot,
    });
  }

  startGame() {
    if (this.state.players.length < 2) throw new Error("Butuh minimal 2 pemain");
    
    // 1. Siapkan deck awal tanpa Defuse & Exploding Kittens
    let deck = generateStandardDeck();
    let defuses: Card[] = [];

    // Pisahkan Defuse
    deck = deck.filter(c => {
      if (c.type === 'Defuse') {
        defuses.push(c);
        return false;
      }
      return true;
    });

    // 2. Acak sisa kartu
    deck = shuffle(deck);

    // 3. Bagi kartu ke pemain (masing-masing 1 Defuse + 7 kartu lain = 8 kartu)
    this.state.players.forEach(p => {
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
      deck.push(createCard('ExplodingKitten', 'Exploding Kitten', 'BOOM! Kamu meledak!'));
    }

    // 6. Acak deck terakhir kali
    this.state.deck = shuffle(deck);
    this.state.discardPile = [];
    this.state.currentPlayerIndex = 0;
    this.state.status = 'playing';
    this.state.winner = null;
  }

  // ============================
  // GAMEPLAY ACTIONS
  // ============================

  get currentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex];
  }

  // Mengakhiri giliran dengan mengambil kartu
  drawCard(playerId: string) {
    if (this.state.status !== 'playing') return;
    if (playerId !== this.currentPlayer.id) throw new Error("Bukan giliranmu!");

    const card = this.state.deck.pop();
    if (!card) return; // Deck habis (seharusnya tidak terjadi di aturan standar)

    if (card.type === 'ExplodingKitten') {
      this.handleExplosion(this.currentPlayer, card);
    } else {
      this.currentPlayer.hand.push(card);
      this.nextTurn();
    }
  }

  // Memainkan kartu dari tangan (Belum ada logika efek kartunya untuk MVP ini)
  playCard(playerId: string, cardId: string, targetId?: string) {
    if (this.state.status !== 'playing') return;
    if (playerId !== this.currentPlayer.id) throw new Error("Bukan giliranmu!");

    const player = this.currentPlayer;
    const cardIndex = player.hand.findIndex(c => c.id === cardId);
    
    if (cardIndex === -1) return;

    const [card] = player.hand.splice(cardIndex, 1);
    this.state.discardPile.push(card);

    // TODO: Implementasi logika efek tiap kartu (Attack, Skip, dll)
    console.log(`Pemain ${player.name} memainkan ${card.name}`);
  }

  // ============================
  // INTERNAL LOGIC
  // ============================

  private handleExplosion(player: Player, kitten: Card) {
    // Cek apakah punya Defuse
    const defuseIndex = player.hand.findIndex(c => c.type === 'Defuse');
    
    if (defuseIndex !== -1) {
      // Punya Defuse: Selamat!
      const [defuse] = player.hand.splice(defuseIndex, 1);
      this.state.discardPile.push(defuse);
      
      // Secara aturan, pemain memasukkan Kitten kembali ke deck secara rahasia.
      // Untuk MVP, kita letakkan kembali ke posisi acak di dalam deck.
      const insertPosition = Math.floor(Math.random() * (this.state.deck.length + 1));
      this.state.deck.splice(insertPosition, 0, kitten);
      
      this.nextTurn();
    } else {
      // Meledak dan mati
      player.isAlive = false;
      this.state.discardPile.push(kitten); // Buang kitten
      // Buang semua kartunya
      this.state.discardPile.push(...player.hand);
      player.hand = [];
      
      this.checkWinCondition();
      if (this.state.status === 'playing') {
        this.nextTurn();
      }
    }
  }

  private nextTurn() {
    do {
      this.state.currentPlayerIndex = (this.state.currentPlayerIndex + 1) % this.state.players.length;
    } while (!this.currentPlayer.isAlive);

    // Opsional: Jika pemain selanjutnya adalah BOT, trigger AI
    if (this.currentPlayer.isBot) {
      this.triggerBotTurn();
    }
  }

  private checkWinCondition() {
    const alivePlayers = this.state.players.filter(p => p.isAlive);
    if (alivePlayers.length === 1) {
      this.state.status = 'finished';
      this.state.winner = alivePlayers[0];
    }
  }

  // ============================
  // BOT LOGIC (MVP)
  // ============================

  private triggerBotTurn() {
    // Delay sedikit agar terasa natural
    setTimeout(() => {
      if (this.state.status !== 'playing') return;
      if (!this.currentPlayer.isAlive || !this.currentPlayer.isBot) return;

      // Logika bot super sederhana: Langsung draw card.
      // (Bisa dikembangkan untuk memainkan kartu terlebih dahulu)
      this.drawCard(this.currentPlayer.id);
      
    }, 1500); // 1.5 detik
  }
}

// Singleton store instance export
export const gameStore = new GameStore();
