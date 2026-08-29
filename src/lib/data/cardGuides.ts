export interface CardGuide {
  name: string;
  image: string;
  color: string;
  desc: string;
}

export const cardGuides: CardGuide[] = [
  {
    name: 'Exploding Kitten',
    image: '/cards/exploding_kitten.jpg',
    color: '#1c1c1c',
    desc: 'Kamu langsung MELEDAK dan KALAH jika mengambil kartu ini (kecuali kamu punya Defuse).'
  },
  {
    name: 'Defuse',
    image: '/cards/defuse.jpg',
    color: '#10b981',
    desc: 'Satu-satunya penyelamatmu. Mainkan ini saat menarik Exploding Kitten. Kamu bisa menaruh kembali Kitten tersebut ke tumpukan secara rahasia.'
  },
  {
    name: 'Attack',
    image: '/cards/attack.jpg',
    color: '#ef4444',
    desc: 'Akhiri giliranmu tanpa mengambil kartu, dan paksa pemain berikutnya untuk mengambil 2 giliran berturut-turut.'
  },
  {
    name: 'Targeted Attack',
    image: '/cards/targeted_attack_2x_deploy_the_groin_kicking_panda_bear.jpg',
    color: '#ef4444',
    desc: 'Seperti Attack, tapi kamu bisa memilih siapa pemain malang yang harus mengambil 2 giliran.'
  },
  {
    name: 'Personal Attack',
    image:
      '/cards/personal_attack_finally_throw_up_all_the_crayons_you_ate_when_you_were_a_kid.jpg',
    color: '#ef4444',
    desc: 'Serang dirimu sendiri! Kamu terpaksa harus mengambil 3 giliran berturut-turut.'
  },
  {
    name: 'Skip',
    image: '/cards/skip.jpg',
    color: '#3b82f6',
    desc: 'Akhiri giliranmu langsung tanpa mengambil kartu dari tumpukan.'
  },
  {
    name: 'Super Skip',
    image: '/cards/super_skip_hitch_a_ride_on_a_corgihorse.jpg',
    color: '#3b82f6',
    desc: 'Sangat berguna saat diserang! Akhiri SEMUA sisa giliranmu sekaligus tanpa mengambil kartu satupun.'
  },
  {
    name: 'Favor',
    image: '/cards/favor.jpg',
    color: '#10b981',
    desc: 'Paksa satu pemain lain untuk memberimu 1 kartu dari tangan mereka. (Mereka yang memilih kartunya).'
  },
  {
    name: 'See the Future',
    image: '/cards/see_the_future.jpg',
    color: '#E91E63',
    desc: 'Intip 3 kartu teratas dari tumpukan secara rahasia.'
  },
  {
    name: 'Shuffle',
    image: '/cards/shuffle.jpg',
    color: '#8B4513',
    desc: 'Acak tumpukan kartu (Draw Pile) agar urutannya berubah.'
  },
  {
    name: 'Nope',
    image: '/cards/nope_a_jackanope_bounds_into_the_room.jpg',
    color: '#E53935',
    desc: 'Hentikan aksi kartu lain apapun (KECUALI Exploding Kitten dan Defuse). Bisa dimainkan kapan saja.'
  },
  {
    name: 'Cat Cards',
    image: '/cards/tacocat.jpg',
    color: '#1c1c1c',
    desc: 'Tacocat, Hairy Potato Cat, dll. Mainkan 2 Kartu Kucing yang sama sebagai pasangan untuk mencuri 1 kartu acak dari pemain lain.'
  },
  {
    name: 'Feral Cat',
    image: '/cards/cat_card_1.jpg',
    color: '#9C27B0',
    desc: 'Berfungsi sebagai Wildcard. Bisa dipasangkan dengan Kartu Kucing apapun untuk membentuk pasangan pencuri.'
  },
  {
    name: 'Alter the Future',
    image: '/cards/alter_the_future_cat_wizard.jpg',
    color: '#E91E63',
    desc: 'Intip 3 kartu teratas dan SUSUN ULANG urutannya semaumu sebelum mengembalikannya.'
  },
  {
    name: 'Reverse',
    image: '/cards/reverse_go_back_in_time_and_steal_a_pregnant_dinosaur.jpg',
    color: '#FF9800',
    desc: 'Balikkan urutan giliran bermain dan akhiri giliranmu tanpa menarik kartu.'
  },
  {
    name: 'Draw from Bottom',
    image:
      '/cards/draw_from_the_bottom_take_a_big_bite_of_your_coward_sandwich.jpg',
    color: '#795548',
    desc: 'Alih-alih mengambil kartu teratas dari tumpukan untuk mengakhiri giliranmu, tariklah kartu yang paling bawah.'
  },
  {
    name: 'Swap Top and Bottom',
    image: '/cards/swap_top_and_bottom.jpg',
    color: '#9E9E9E',
    desc: 'Tukar posisi kartu yang paling atas dengan kartu yang paling bawah di tumpukan tanpa melihat isinya.'
  },
  {
    name: 'Garbage Collection',
    image: '/cards/garbage_collection.jpg',
    color: '#8BC34A',
    desc: 'Setiap pemain (termasuk kamu) wajib memilih 1 kartu dari tangan mereka untuk dibuang kembali ke dalam tumpukan.'
  },
  {
    name: 'Catomic Bomb',
    image: '/cards/catomic_bomb.jpg',
    color: '#fcd34d',
    desc: 'Tarik SEMUA Exploding Kitten dari tumpukan, acak tumpukan, lalu taruh semua Kitten di paling atas!'
  },
  {
    name: 'Mark',
    image: '/cards/mark.jpg',
    color: '#FFEB3B',
    desc: 'Pilih pemain. Salah satu kartu acak di tangannya akan diputar menghadap ke luar sehingga semua orang bisa melihatnya.'
  },
  {
    name: 'Curse of the Cat Butt',
    image: '/cards/curse_of_the_cat_butt.jpg',
    color: '#9C27B0',
    desc: 'Pemain target menjadi BUTA! Semua kartunya terbalik dan diacak, ia harus bermain buta sampai selesai menarik kartu.'
  },
  {
    name: 'Imploding Kitten',
    image: '/cards/imploding_kitten.jpg',
    color: '#1c1c1c',
    desc: 'Jika ditarik tertutup: taruh kembali MENGHADAP ATAS. Jika ditarik menghadap atas: KAMU MELEDAK TAK BISA DI-DEFUSE!'
  },
  {
    name: 'Streaking Kitten',
    image: '/cards/streaking_kitten.jpg',
    color: '#FFC107',
    desc: 'Selama kartu ini ada di tanganmu, kamu bisa menyimpan 1 Exploding Kitten tanpa meledak!'
  },
  {
    name: 'Clone',
    image: '/cards/clone_find_a_pair_of_nosfera_twos.jpg',
    color: '#9C27B0',
    desc: 'Menggandakan efek dari kartu apapun yang terakhir dimainkan di tumpukan buangan.'
  },
  {
    name: 'Share the Future',
    image: '/cards/share_the_future_listen_to_the_words_of_an_emo_emu.jpg',
    color: '#E91E63',
    desc: 'Intip 3 kartu teratas. Kartu yang kamu lihat akan diumumkan ke semua pemain secara publik!'
  },
  {
    name: 'Dig Deeper',
    image: '/cards/dig_deeper_get_more_than_you_bargained_for.jpg',
    color: '#795548',
    desc: 'Gali kartu teratas. Kamu bisa memilih untuk mengambilnya ATAU mengembalikannya dan mengambil kartu di bawahnya.'
  },
  {
    name: 'Bury',
    image: '/cards/bury_bury_something_that_probably_shouldnt_be_buried.jpg',
    color: '#607D8B',
    desc: 'Ambil kartu teratas, lalu kubur kembali ke posisi manapun di dalam tumpukan secara rahasia.'
  },
  {
    name: 'Barking Kitten',
    image: '/cards/barking_kitten_dog_house_new.jpg',
    color: '#E53935',
    desc: 'Jika ada lawan yang pegang kartu ini, lawan MELEDAK! Jika tidak, jadi jebakan untuk siapapun yang menarik kartu kembarannya.'
  }
];
