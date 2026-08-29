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

export interface ChatMessage {
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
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

export interface FavorAction {
  type: 'Favor';
  requesterId: string;
  targetId: string;
}

export interface AttackAction {
  type: 'Attack';
  playerId: string;
}

export interface SelectPairTargetAction {
  type: 'SelectPairTarget';
  playerId: string;
  targetId: string;
  cardIds: string[];
}

export interface SelectThreeCardTargetAction {
  type: 'SelectThreeCardTarget';
  playerId: string;
  targetId: string;
  cardIds: string[];
}

export interface SelectTargetedAttackAction {
  type: 'SelectTargetedAttack';
  playerId: string;
}

export interface SelectFavorTargetAction {
  type: 'SelectFavorTarget';
  playerId: string;
}

export interface SelectMarkTargetAction {
  type: 'SelectMarkTarget';
  playerId: string;
}

export interface SelectCurseTargetAction {
  type: 'SelectCurseTarget';
  playerId: string;
}

export interface SelectFiveCardTargetAction {
  type: 'SelectFiveCardTarget';
  playerId: string;
  cardIds: string[];
}

export type PendingAction =
  | SeeTheFutureAction
  | ShareTheFutureAction
  | AlterTheFutureAction
  | DigDeeperAction
  | BuryAction
  | DefuseAction
  | GarbageCollectionAction
  | PlaceImplodingKittenAction
  | FavorAction
  | AttackAction
  | SelectPairTargetAction
  | SelectThreeCardTargetAction
  | SelectTargetedAttackAction
  | SelectFavorTargetAction
  | SelectMarkTargetAction
  | SelectCurseTargetAction
  | SelectFiveCardTargetAction;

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
  isDevMode?: boolean;
  deckType?: 'standard' | 'quick';
  explosionAlert?: {
    playerId: string;
    card: Card;
    status: 'exploding' | 'defused' | 'reinserted';
    insertIndex?: number;
    timestamp: number;
  } | null;
}

export interface GameActions {
  addPlayer(name: string, isBot?: boolean): void;
  removePlayer(playerId: string): void;
  setGameMode(mode: 'solo' | 'hotseat' | 'online'): void;
  startGame(): void;
}
