export type CardType = 
  | 'ExplodingKitten'
  | 'Defuse'
  | 'Attack'
  | 'Skip'
  | 'Favor'
  | 'Shuffle'
  | 'SeeTheFuture'
  | 'Nope'
  | 'Tacocat'
  | 'Cattermelon'
  | 'HairyPotatoCat'
  | 'BeardCat'
  | 'RainbowRalphingCat'
  | 'Reverse'
  | 'TargetedAttack'
  | 'PersonalAttack'
  | 'SuperSkip'
  | 'DrawFromTheBottom'
  | 'SwapTopAndBottom';

export interface Card {
  id: string;
  type: CardType;
  name: string;
  description: string;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  isAlive: boolean;
  isBot: boolean;
}

export interface SeeTheFutureAction {
  type: 'SeeTheFuture';
  cards: Card[];
  playerId: string;
}

export interface DefuseAction {
  type: 'Defuse';
  playerId: string;
  kitten: Card;
}

export type PendingAction = SeeTheFutureAction | DefuseAction;

export interface GameState {
  deck: Card[];
  discardPile: Card[];
  players: Player[];
  currentPlayerIndex: number;
  currentTurnRemaining: number;
  playDirection: 1 | -1;
  status: 'menu' | 'lobby' | 'playing' | 'finished';
  gameMode: 'solo' | 'hotseat' | 'online' | null;
  winner: Player | null;
  pendingAction: PendingAction | null; // Untuk efek seperti See The Future
  actionLog: { id: number; message: string; timestamp: number } | null;
  actionHistory: { id: number; message: string; timestamp: number }[];
}

export interface GameActions {
  addPlayer(name: string, isBot?: boolean): void;
  setGameMode(mode: 'solo' | 'hotseat' | 'online'): void;
  startGame(): void;
}
