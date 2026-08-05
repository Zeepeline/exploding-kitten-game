import type { Card, CardType } from '../types/game';

const generateId = () => Math.random().toString(36).substring(2, 9);

export function createCard(type: CardType, name: string, description: string): Card {
  return {
    id: generateId(),
    type,
    name,
    description
  };
}

// Fisher-Yates Shuffle
export function shuffle<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export function generateStandardDeck(): Card[] {
  const deck: Card[] = [];

  // Add 6 Defuses (we will pull some out during setup based on players)
  for (let i = 0; i < 6; i++) {
    deck.push(createCard('Defuse', 'Defuse', 'Menjinakkan Exploding Kitten!'));
  }

  // Add Action Cards
  for (let i = 0; i < 4; i++) deck.push(createCard('Attack', 'Attack', 'Akhiri giliran tanpa ambil kartu, paksa pemain berikutnya ambil 2x.'));
  for (let i = 0; i < 4; i++) deck.push(createCard('Skip', 'Skip', 'Akhiri giliran tanpa mengambil kartu.'));
  for (let i = 0; i < 4; i++) deck.push(createCard('Favor', 'Favor', 'Paksa 1 pemain memberimu 1 kartu (mereka yang memilih).'));
  for (let i = 0; i < 4; i++) deck.push(createCard('Shuffle', 'Shuffle', 'Acak tumpukan kartu (deck).'));
  for (let i = 0; i < 5; i++) deck.push(createCard('SeeTheFuture', 'See The Future', 'Intip 3 kartu teratas di deck.'));
  for (let i = 0; i < 5; i++) deck.push(createCard('Nope', 'Nope', 'Membatalkan aksi kartu apa pun (kecuali Exploding Kitten atau Defuse).'));

  // Add Cat Cards (Pairs)
  const catTypes: CardType[] = ['Tacocat', 'Cattermelon', 'HairyPotatoCat', 'BeardCat', 'RainbowRalphingCat'];
  for (const cat of catTypes) {
    for (let i = 0; i < 4; i++) {
      deck.push(createCard(cat, cat, `Kumpulkan 2 kartu ${cat} untuk mencuri kartu lawan secara acak.`));
    }
  }

  return deck;
}
