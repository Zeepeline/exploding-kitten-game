import type * as Party from "partykit/server";
import type { Card, GameState } from "../lib/types/game";
import { generateStandardDeck, shuffle } from "../lib/utils/deck";

export default class Server implements Party.Server {
  state: GameState;

  constructor(readonly room: Party.Room) {
    this.state = {
      deck: [],
      discardPile: [],
      players: [],
      currentPlayerIndex: 0,
      currentTurnRemaining: 1,
      status: "lobby",
      gameMode: "online",
      winner: null,
      pendingAction: null,
      actionLog: null,
      actionHistory: [],
      playDirection: 1,
    };
  }

  onConnect(conn: Party.Connection) {
    // A player connected
    conn.send(JSON.stringify({ type: "SYNC", state: this.state }));
  }

  onMessage(message: string) {
    const data = JSON.parse(message);

    switch (data.type) {
      case "ADD_PLAYER":
        if (this.state.players.length < 5 && this.state.status === "lobby") {
          this.state.players.push({
            id: data.playerId,
            name: data.name,
            hand: [],
            isAlive: true,
            isBot: data.isBot,
          });
        }
        break;

      case "START_GAME":
        if (this.state.players.length >= 2) {
          this.startGame();
        }
        break;

      case "DRAW_CARD":
        if (
          this.state.players[this.state.currentPlayerIndex].id === data.playerId
        ) {
          this.drawCard(data.playerId);
        }
        break;

      case "PLAY_CARDS":
        if (
          this.state.players[this.state.currentPlayerIndex].id === data.playerId
        ) {
          this.playCards(data.playerId, data.cardIds, data.targetId);
        }
        break;

      case "RESOLVE_PENDING":
        if (
          this.state.players[this.state.currentPlayerIndex].id === data.playerId
        ) {
          this.state.pendingAction = null;
        }
        break;
    }

    // Broadcast the new state to everyone
    this.room.broadcast(JSON.stringify({ type: "SYNC", state: this.state }));
  }

  // --- GAME LOGIC ---

  private startGame() {
    let deck = generateStandardDeck();
    const defuses: Card[] = [];

    deck = deck.filter((c) => {
      if (c.type === "Defuse") {
        defuses.push(c);
        return false;
      }
      return c.type !== "ExplodingKitten";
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

    const explodingKittens = generateStandardDeck().filter(
      (c) => c.type === "ExplodingKitten",
    );
    const kittensNeeded = this.state.players.length - 1;
    deck.push(...explodingKittens.slice(0, kittensNeeded));
    deck.push(...defuses);

    this.state.deck = shuffle(deck);
    this.state.discardPile = [];
    this.state.status = "playing";
    this.state.currentPlayerIndex = 0;
    this.state.currentTurnRemaining = 1;
    this.state.winner = null;
  }

  private drawCard(playerId: string) {
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player) return;

    // Simplification for MVP: We just pop the top card
    const drawnCard = this.state.deck.pop();
    if (!drawnCard) return;

    if (drawnCard.type === "ExplodingKitten") {
      const defuseIdx = player.hand.findIndex((c) => c.type === "Defuse");
      if (defuseIdx > -1) {
        player.hand.splice(defuseIdx, 1);
        this.state.discardPile.push(drawnCard);
        this.state.deck.unshift({ ...drawnCard, id: Math.random().toString() });
        this.endCurrentTurn();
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

    for (const card of cardsToPlay) {
      const idx = player.hand.findIndex((c) => c.id === card.id);
      player.hand.splice(idx, 1);
      this.state.discardPile.push(card);
    }

    this.state.pendingAction = null;

    if (cardsToPlay.length === 1) {
      const card = cardsToPlay[0];
      switch (card.type) {
        case "Attack":
          this.moveToNextPlayer(2);
          break;
        case "Skip":
          this.endCurrentTurn();
          break;
        case "Shuffle":
          this.state.deck = shuffle(this.state.deck);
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
        case "Favor":
          if (targetId) this.stealRandomCard(playerId, targetId);
          break;
      }
    } else if (
      cardsToPlay.length === 2 &&
      cardsToPlay[0].type === cardsToPlay[1].type
    ) {
      if (targetId) this.stealRandomCard(playerId, targetId);
    }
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

  private stealRandomCard(stealerId: string, targetId: string) {
    const target = this.state.players.find((p) => p.id === targetId);
    const stealer = this.state.players.find((p) => p.id === stealerId);
    if (target && stealer && target.hand.length > 0) {
      const randIdx = Math.floor(Math.random() * target.hand.length);
      const stolen = target.hand.splice(randIdx, 1)[0];
      stealer.hand.push(stolen);
    }
  }

  private checkWinCondition() {
    const alivePlayers = this.state.players.filter((p) => p.isAlive);
    if (alivePlayers.length === 1) {
      this.state.status = "finished";
      this.state.winner = alivePlayers[0];
    }
  }
}
