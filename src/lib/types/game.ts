export type CardType = 
  | 'ExplodingKitten'
  | 'Defuse'
  | 'Attack'
  | 'Skip'
  | 'Favor'
  | 'Shuffle'
  | 'SeeTheFuture'
  | 'AlterTheFuture'
  | 'Nope'
  | 'FeralCat'
  | 'GarbageCollection'
  | 'CatomicBomb'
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
  | 'SwapTopAndBottom'
  | 'ImplodingKitten'
  | 'StreakingKitten'
  | 'CurseOfTheCatButt'
  | 'Mark'
  | 'Clone'
  | 'ShareTheFuture'
  | 'DigDeeper'
  | 'Bury'
  | 'BarkingKitten';

export interface Card {
  id: string;
  type: CardType;
  name: string;
  description: string;
  isMarked?: boolean;
  isFaceUp?: boolean;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  isAlive: boolean;
  isBot: boolean;
  isBlind?: boolean;
  deployedBarkingKitten?: boolean;
  activeEmote?: { text: string; expiresAt: number };
}

export interface SeeTheFutureAction {
  type: 'SeeTheFuture';
  cards: Card[];
  playerId: string;
}

export interface ShareTheFutureAction {
  type: 'ShareTheFuture';
  cards: Card[];
  playerId: string;
}

export interface AlterTheFutureAction {
  type: 'AlterTheFuture';
  cards: Card[];
  playerId: string;
}

export interface DigDeeperAction {
  type: 'DigDeeper';
  card: Card;
  playerId: string;
}

export interface BuryAction {
  type: 'Bury';
  card: Card;
  playerId: string;
}

export interface DefuseAction {
  type: 'Defuse';
  playerId: string;
  kitten: Card;
}

export interface GarbageCollectionAction {
  type: 'GarbageCollection';
  pendingPlayerIds: string[];
  submittedCards: Card[];
}

export interface PlaceImplodingKittenAction {
  type: 'PlaceImplodingKitten';
  playerId: string;
  kitten: Card;
}

export type PendingAction = SeeTheFutureAction | ShareTheFutureAction | AlterTheFutureAction | DigDeeperAction | BuryAction | DefuseAction | GarbageCollectionAction | PlaceImplodingKittenAction;

export interface InterruptionPending {
  cardIds: string[];
  playerId: string;
  targetId?: string;
  timeoutAt: number;
  nopeCount: number;
}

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
  interruptionPending: InterruptionPending | null; // Untuk efek seperti See The Future
  actionLog: { id: number; message: string; timestamp: number } | null;
  lastDrawnCard?: Card | null;
  actionHistory: { id: number; message: string; timestamp: number }[];
  deadPlayerIds?: string[];
}

export interface GameActions {
  addPlayer(name: string, isBot?: boolean): void;
  setGameMode(mode: 'solo' | 'hotseat' | 'online'): void;
  startGame(): void;
}
