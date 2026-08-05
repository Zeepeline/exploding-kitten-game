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
  | 'RainbowRalphingCat';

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

export interface GameState {
  deck: Card[];
  discardPile: Card[];
  players: Player[];
  currentPlayerIndex: number;
  status: 'lobby' | 'playing' | 'finished';
  winner: Player | null;
}
