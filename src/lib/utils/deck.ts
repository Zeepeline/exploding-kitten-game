import type { Card, CardType } from '../types/game';

const generateId = () => Math.random().toString(36).substring(2, 9);

export function createCard(
  type: CardType,
  name: string,
  description: string
): Card {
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

/**
 * Menghasilkan dek standar yang telah dioptimalkan & dirampingkan (sekitar 40-45 kartu)
 * agar permainan lebih cepat, taktis, dan menegangkan!
 */
export function generateStandardDeck(): Card[] {
  const deck: Card[] = [];

  // Defuses (ditarik saat setup sesuai jumlah pemain)
  for (let i = 0; i < 6; i++) {
    deck.push(createCard('Defuse', 'Defuse', 'Menjinakkan Exploding Kitten!'));
  }

  // Action Cards Pokok (Dioptimalkan jadi 2-3 per kartu)
  for (let i = 0; i < 3; i++)
    deck.push(
      createCard(
        'Attack',
        'Attack',
        'Akhiri giliran tanpa ambil kartu, paksa pemain berikutnya ambil 2x.'
      )
    );
  for (let i = 0; i < 3; i++)
    deck.push(
      createCard('Skip', 'Skip', 'Akhiri giliran tanpa mengambil kartu.')
    );
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'Favor',
        'Favor',
        'Paksa 1 pemain memberimu 1 kartu (mereka yang memilih).'
      )
    );
  for (let i = 0; i < 2; i++)
    deck.push(createCard('Shuffle', 'Shuffle', 'Acak tumpukan kartu (deck).'));
  for (let i = 0; i < 3; i++)
    deck.push(
      createCard(
        'SeeTheFuture',
        'See The Future',
        'Intip 3 kartu teratas di deck.'
      )
    );

  // Kartu Pertahanan & Interupsi
  for (let i = 0; i < 3; i++)
    deck.push(
      createCard(
        'Nope',
        'Nope',
        'Batalkan aksi pemain lain (bisa di-Nope lagi).'
      )
    );

  // Expansion Action Cards (Variasi gameplay yang seimbang)
  for (let i = 0; i < 2; i++)
    deck.push(createCard('Reverse', 'Reverse', 'Putar balik arah giliran.'));
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'TargetedAttack',
        'TargetedAttack',
        'Serang pemain tertentu (mereka ambil 2 giliran).'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'PersonalAttack',
        'PersonalAttack',
        'Serang dirimu sendiri (tambah 3 giliranmu).'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard('SuperSkip', 'SuperSkip', 'Akhiri semua giliranmu saat ini.')
    );
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'DrawFromTheBottom',
        'DrawFromTheBottom',
        'Ambil kartu dari paling bawah deck.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'SwapTopAndBottom',
        'SwapTopAndBottom',
        'Tukar kartu teratas dan terbawah deck.'
      )
    );
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'AlterTheFuture',
        'AlterTheFuture',
        'Lihat 3 kartu teratas & ubah urutannya.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'GarbageCollection',
        'GarbageCollection',
        'Semua pemain mengembalikan 1 kartu ke deck.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'CatomicBomb',
        'CatomicBomb',
        'Tarik semua bom ke atas deck, akhiri giliranmu.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'ImplodingKitten',
        'ImplodingKitten',
        'Kitten meledak yang tidak bisa di-Defuse! Jika diambil face-down, taruh kembali face-up.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'StreakingKitten',
        'StreakingKitten',
        'Memungkinkanmu menyimpan 1 Exploding Kitten di tangan tanpa meledak.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'CurseOfTheCatButt',
        'CurseOfTheCatButt',
        'Buat 1 lawan bermain buta (kartu mereka terbalik).'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'Mark',
        'Mark',
        'Tandai 1 kartu lawan secara acak agar semua orang bisa melihatnya.'
      )
    );

  // Kartu Kucing Kembar (Pairs / Pencuri Kartu) - 2 per jenis (cukup untuk 1 pair)
  const catTypes: CardType[] = [
    'Tacocat',
    'Cattermelon',
    'HairyPotatoCat',
    'BeardCat',
    'RainbowRalphingCat'
  ];
  for (const cat of catTypes) {
    for (let i = 0; i < 2; i++) {
      deck.push(
        createCard(
          cat,
          cat,
          `Kumpulkan 2 kartu ${cat} untuk mencuri kartu lawan secara acak.`
        )
      );
    }
  }

  // Feral Cat (Kartu Wildcard Kucing)
  for (let i = 0; i < 2; i++) {
    deck.push(
      createCard(
        'FeralCat',
        'FeralCat',
        'Gunakan sebagai kartu kucing jenis apa pun.'
      )
    );
  }

  // Kartu Spesial Tambahan (1 masing-masing agar variatif)
  deck.push(
    createCard(
      'Clone',
      'Clone',
      'Tiru aksi dari kartu terakhir yang dimainkan.'
    )
  );
  deck.push(
    createCard(
      'ShareTheFuture',
      'Share The Future',
      'Intip 3 kartu teratas dan tunjukkan pada semua pemain.'
    )
  );
  deck.push(
    createCard(
      'DigDeeper',
      'Dig Deeper',
      'Lihat kartu teratas, ambil atau kembalikan dan ambil yang bawahnya.'
    )
  );
  deck.push(
    createCard(
      'Bury',
      'Bury',
      'Ambil kartu, lalu sisipkan kembali ke dalam deck.'
    )
  );
  deck.push(
    createCard(
      'BarkingKitten',
      'Barking Kitten',
      'Jika ada lawan yang pegang, lawan meledak! Jika tidak, jadi jebakan untuk penarik berikutnya.'
    )
  );

  return deck;
}

/**
 * Menghasilkan dek ringkas khusus mode "Quick Game" (~20-22 kartu).
 * Sangat cepat, aksi padat, dan langsung to the point!
 */
export function generateQuickDeck(): Card[] {
  const deck: Card[] = [];

  // Defuses (ditarik saat setup)
  for (let i = 0; i < 4; i++) {
    deck.push(createCard('Defuse', 'Defuse', 'Menjinakkan Exploding Kitten!'));
  }

  // Kartu Aksi Inti
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'Attack',
        'Attack',
        'Paksa pemain berikutnya mengambil 2 giliran.'
      )
    );
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard('Skip', 'Skip', 'Akhiri giliran tanpa mengambil kartu.')
    );
  for (let i = 0; i < 2; i++)
    deck.push(
      createCard(
        'SeeTheFuture',
        'See The Future',
        'Intip 3 kartu teratas di dek.'
      )
    );
  for (let i = 0; i < 2; i++)
    deck.push(createCard('Nope', 'Nope', 'Batalkan aksi pemain lain.'));
  for (let i = 0; i < 1; i++)
    deck.push(createCard('Shuffle', 'Shuffle', 'Acak tumpukan kartu.'));
  for (let i = 0; i < 1; i++)
    deck.push(createCard('Favor', 'Favor', 'Minta 1 kartu dari lawan.'));
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard('TargetedAttack', 'TargetedAttack', 'Serang pemain tertentu.')
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'AlterTheFuture',
        'AlterTheFuture',
        'Lihat & ubah urutan 3 kartu teratas.'
      )
    );
  for (let i = 0; i < 1; i++)
    deck.push(
      createCard(
        'DrawFromTheBottom',
        'DrawFromTheBottom',
        'Ambil kartu dari paling bawah dek.'
      )
    );

  // Sepasang Kucing Pencuri Kartu (1 Pair)
  deck.push(
    createCard(
      'Tacocat',
      'Tacocat',
      'Kumpulkan 2 kartu untuk mencuri kartu lawan.'
    )
  );
  deck.push(
    createCard(
      'Tacocat',
      'Tacocat',
      'Kumpulkan 2 kartu untuk mencuri kartu lawan.'
    )
  );
  deck.push(createCard('FeralCat', 'FeralCat', 'Wildcard kucing untuk pair.'));

  return deck;
}
