<script lang="ts">
  import { audio } from '$lib/utils/audio';

  let { isOpen, onClose } = $props<{
    isOpen: boolean;
    onClose: () => void;
  }>();

  function handleClose() {
    audio.playHover();
    onClose();
  }

  let activeTab = $state<'goal' | 'turn' | 'cards'>('goal');
  
  // Pagination State

  const cardGuides = [
    { name: 'Exploding Kitten', image: '/cards/exploding_kitten.jpg', color: '#1c1c1c', desc: 'Kamu langsung MELEDAK dan KALAH jika mengambil kartu ini (kecuali kamu punya Defuse).' },
    { name: 'Defuse', image: '/cards/defuse.jpg', color: '#10b981', desc: 'Satu-satunya penyelamatmu. Mainkan ini saat menarik Exploding Kitten. Kamu bisa menaruh kembali Kitten tersebut ke tumpukan secara rahasia.' },
    { name: 'Attack', image: '/cards/attack.jpg', color: '#ef4444', desc: 'Akhiri giliranmu tanpa mengambil kartu, dan paksa pemain berikutnya untuk mengambil 2 giliran berturut-turut.' },
    { name: 'Targeted Attack', image: '/cards/targeted_attack_2x_deploy_the_groin_kicking_panda_bear.jpg', color: '#ef4444', desc: 'Seperti Attack, tapi kamu bisa memilih siapa pemain malang yang harus mengambil 2 giliran.' },
    { name: 'Personal Attack', image: '/cards/personal_attack_finally_throw_up_all_the_crayons_you_ate_when_you_were_a_kid.jpg', color: '#ef4444', desc: 'Serang dirimu sendiri! Kamu terpaksa harus mengambil 3 giliran berturut-turut.' },
    { name: 'Skip', image: '/cards/skip.jpg', color: '#3b82f6', desc: 'Akhiri giliranmu langsung tanpa mengambil kartu dari tumpukan.' },
    { name: 'Super Skip', image: '/cards/super_skip_hitch_a_ride_on_a_corgihorse.jpg', color: '#3b82f6', desc: 'Sangat berguna saat diserang! Akhiri SEMUA sisa giliranmu sekaligus tanpa mengambil kartu satupun.' },
    { name: 'Favor', image: '/cards/favor.jpg', color: '#10b981', desc: 'Paksa satu pemain lain untuk memberimu 1 kartu dari tangan mereka. (Mereka yang memilih kartunya).' },
    { name: 'See the Future', image: '/cards/see_the_future.jpg', color: '#E91E63', desc: 'Intip 3 kartu teratas dari tumpukan secara rahasia.' },
    { name: 'Shuffle', image: '/cards/shuffle.jpg', color: '#8B4513', desc: 'Acak tumpukan kartu (Draw Pile) agar urutannya berubah.' },
    { name: 'Nope', image: '/cards/nope_a_jackanope_bounds_into_the_room.jpg', color: '#E53935', desc: 'Hentikan aksi kartu lain apapun (KECUALI Exploding Kitten dan Defuse). Bisa dimainkan kapan saja.' },
    { name: 'Cat Cards', image: '/cards/tacocat.jpg', color: '#1c1c1c', desc: 'Tacocat, Hairy Potato Cat, dll. Mainkan 2 Kartu Kucing yang sama sebagai pasangan untuk mencuri 1 kartu acak dari pemain lain.' },
    { name: 'Feral Cat', image: '/cards/cat_card_1.jpg', color: '#9C27B0', desc: 'Berfungsi sebagai Wildcard. Bisa dipasangkan dengan Kartu Kucing apapun untuk membentuk pasangan pencuri.' },
    { name: 'Alter the Future', image: '/cards/alter_the_future_cat_wizard.jpg', color: '#E91E63', desc: 'Intip 3 kartu teratas dan SUSUN ULANG urutannya semaumu sebelum mengembalikannya.' },
    { name: 'Reverse', image: '/cards/reverse_go_back_in_time_and_steal_a_pregnant_dinosaur.jpg', color: '#FF9800', desc: 'Balikkan urutan giliran bermain dan akhiri giliranmu tanpa menarik kartu.' },
    { name: 'Draw from Bottom', image: '/cards/draw_from_the_bottom_take_a_big_bite_of_your_coward_sandwich.jpg', color: '#795548', desc: 'Alih-alih mengambil kartu teratas dari tumpukan untuk mengakhiri giliranmu, tariklah kartu yang paling bawah.' },
    { name: 'Swap Top and Bottom', image: '/cards/swap_top_and_bottom.jpg', color: '#9E9E9E', desc: 'Tukar posisi kartu yang paling atas dengan kartu yang paling bawah di tumpukan tanpa melihat isinya.' },
    { name: 'Garbage Collection', image: '/cards/garbage_collection.jpg', color: '#8BC34A', desc: 'Setiap pemain (termasuk kamu) wajib memilih 1 kartu dari tangan mereka untuk dibuang kembali ke dalam tumpukan.' },
    { name: 'Catomic Bomb', image: '/cards/catomic_bomb.jpg', color: '#fcd34d', desc: 'Tarik SEMUA Exploding Kitten dari tumpukan, acak tumpukan, lalu taruh semua Kitten di paling atas!' },
    { name: 'Mark', image: '/cards/mark.jpg', color: '#FFEB3B', desc: 'Pilih pemain. Salah satu kartu acak di tangannya akan diputar menghadap ke luar sehingga semua orang bisa melihatnya.' },
    { name: 'Curse of the Cat Butt', image: '/cards/curse_of_the_cat_butt.jpg', color: '#9C27B0', desc: 'Pemain target menjadi BUTA! Semua kartunya terbalik dan diacak, ia harus bermain buta sampai selesai menarik kartu.' },
    { name: 'Imploding Kitten', image: '/cards/imploding_kitten.jpg', color: '#1c1c1c', desc: 'Jika ditarik tertutup: taruh kembali MENGHADAP ATAS. Jika ditarik menghadap atas: KAMU MELEDAK TAK BISA DI-DEFUSE!' },
    { name: 'Streaking Kitten', image: '/cards/streaking_kitten.jpg', color: '#FFC107', desc: 'Selama kartu ini ada di tanganmu, kamu bisa menyimpan 1 Exploding Kitten tanpa meledak!' },
    { name: 'Clone', image: '/cards/clone_find_a_pair_of_nosfera_twos.jpg', color: '#9C27B0', desc: 'Menggandakan efek dari kartu apapun yang terakhir dimainkan di tumpukan buangan.' },
    { name: 'Share the Future', image: '/cards/share_the_future_listen_to_the_words_of_an_emo_emu.jpg', color: '#E91E63', desc: 'Intip 3 kartu teratas. Kartu yang kamu lihat akan diumumkan ke semua pemain secara publik!' },
    { name: 'Dig Deeper', image: '/cards/dig_deeper_get_more_than_you_bargained_for.jpg', color: '#795548', desc: 'Gali kartu teratas. Kamu bisa memilih untuk mengambilnya ATAU mengembalikannya dan mengambil kartu di bawahnya.' },
    { name: 'Bury', image: '/cards/bury_bury_something_that_probably_shouldnt_be_buried.jpg', color: '#607D8B', desc: 'Ambil kartu teratas, lalu kubur kembali ke posisi manapun di dalam tumpukan secara rahasia.' },
    { name: 'Barking Kitten', image: '/cards/barking_kitten_dog_house_new.jpg', color: '#E53935', desc: 'Jika ada lawan yang pegang kartu ini, lawan MELEDAK! Jika tidak, jadi jebakan untuk siapapun yang menarik kartu kembarannya.' },
  ];

  // Pagination State
  let currentPageIndex = $state(0);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(cardGuides.length / itemsPerPage);

  function nextPage() {
    audio.playHover();
    currentPageIndex = (currentPageIndex + 1) % totalPages;
  }

  function prevPage() {
    audio.playHover();
    currentPageIndex = (currentPageIndex - 1 + totalPages) % totalPages;
  }
</script>

{#if isOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div 
    class="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    onclick={handleClose}
  >
    <div 
      class="bg-[#F9F9F9] border-chunky-lg rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-chunky-xl relative"
      onclick={(e) => e.stopPropagation()}
    >
      
      <!-- Header -->
      <div class="bg-brand-red border-b-4 border-brand-dark p-6 rounded-t-[1.3rem] relative flex items-center">
        <h2 class="text-3xl md:text-4xl font-black text-white uppercase tracking-wider text-shadow-chunky mb-0">Cara Bermain</h2>
        <button 
          class="absolute right-6 w-12 h-12 bg-white border-4 border-brand-dark rounded-full font-black text-2xl flex items-center justify-center hover:bg-accent-yellow transition-all shadow-[4px_4px_0px_var(--color-brand-dark)] active:translate-y-1 active:shadow-none z-10 text-brand-dark"
          onclick={handleClose}
          title="Tutup"
        >
          ✕
        </button>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex border-b-4 border-brand-dark bg-white text-brand-dark overflow-x-auto font-black uppercase text-sm md:text-lg hide-scrollbar">
        <button 
          class="flex-1 py-4 px-6 border-r-4 border-brand-dark whitespace-nowrap hover:bg-gray-100 transition-colors {activeTab === 'goal' ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]' : ''}"
          onclick={() => { audio.playHover(); activeTab = 'goal'; }}
        >
          🎯 Tujuan Game
        </button>
        <button 
          class="flex-1 py-4 px-6 border-r-4 border-brand-dark whitespace-nowrap hover:bg-gray-100 transition-colors {activeTab === 'turn' ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]' : ''}"
          onclick={() => { audio.playHover(); activeTab = 'turn'; }}
        >
          🔄 Cara Jalan
        </button>
        <button 
          class="flex-1 py-4 px-6 whitespace-nowrap hover:bg-gray-100 transition-colors {activeTab === 'cards' ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]' : ''}"
          onclick={() => { audio.playHover(); activeTab = 'cards'; }}
        >
          🃏 Penjelasan Kartu
        </button>
      </div>

      <!-- Content Area -->
      <div class="p-6 md:p-8 overflow-y-auto flex-1 font-bold text-brand-dark text-lg md:text-xl custom-scrollbar bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9IiNjY2MiLz48L3N2Zz4=')]">
        
        {#if activeTab === 'goal'}
          <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div class="bg-white p-6 border-4 border-brand-dark rounded-2xl shadow-[4px_4px_0_var(--color-brand-dark)]">
              <h3 class="text-3xl font-black uppercase text-brand-red mb-4 text-shadow-chunky">Inti Permainan</h3>
              <p class="leading-relaxed">Berdasarkan prinsip **Russian Roulette**, pemain akan secara bergiliran mengambil kartu dari tumpukan (Deck) di tengah meja.</p>
              <br/>
              <p class="leading-relaxed">Jika kamu mengambil kartu 💣 <span class="text-brand-red font-black">EXPLODING KITTEN</span>, kamu <strong>MELEDAK, MATI, DAN KALAH!</strong></p>
              <p class="leading-relaxed mt-2">Pemain terakhir yang bertahan hidup adalah <strong>PEMENANGNYA</strong>.</p>
            </div>
            
            <div class="bg-white p-6 border-4 border-brand-dark rounded-2xl shadow-[4px_4px_0_var(--color-brand-dark)] flex items-center gap-6">
              <img src="/cards/exploding_kitten.jpg" alt="Exploding Kitten" class="w-32 rounded-xl border-4 border-brand-dark rotate-3">
              <div>
                <h3 class="text-2xl font-black uppercase mb-2">Hindari Ledakan!</h3>
                <p>Semua kartu lain di dalam tumpukan berguna untuk membantumu menghindari atau memindahkan kartu Exploding Kitten ke orang lain.</p>
              </div>
            </div>
          </div>
        {/if}

        {#if activeTab === 'turn'}
          <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div class="bg-white p-6 border-4 border-brand-dark rounded-2xl shadow-[4px_4px_0_var(--color-brand-dark)]">
              <h3 class="text-3xl font-black uppercase text-accent-blue mb-4 text-shadow-chunky">Giliranmu</h3>
              <ol class="list-decimal list-inside space-y-4">
                <li>
                  <strong>(Opsional) Mainkan Kartu:</strong> Kamu bisa memainkan kartu sebanyak apapun dari tanganmu dengan menaruhnya di tumpukan buangan (Discard Pile) dan menjalankan efeknya.
                </li>
                <li>
                  <strong>Akhiri Giliran:</strong> Kamu <strong>WAJIB</strong> mengakhiri giliranmu dengan mengambil satu kartu dari tumpukan (Draw Pile) ke tanganmu.
                </li>
              </ol>
              <div class="mt-6 p-4 bg-yellow-100 border-2 border-brand-dark rounded-xl text-brand-dark">
                ⚠️ <strong>Catatan:</strong> Tidak seperti game lain, mengambil kartu di sini berarti MENGAKHIRI giliranmu, bukan memulainya!
              </div>
            </div>
          </div>
        {/if}

        {#if activeTab === 'cards'}
          <div class="animate-in fade-in slide-in-from-bottom-4 flex flex-col items-center pb-8 h-full">
            <h3 class="text-2xl md:text-3xl font-black uppercase text-center mb-4 md:mb-6">Panduan Kartu Resmi</h3>
            
            <div class="relative w-full bg-white border-4 border-brand-dark rounded-3xl p-4 md:p-6 shadow-chunky flex flex-col mb-8">
              
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 w-full pb-8">
                {#each cardGuides.slice(currentPageIndex * itemsPerPage, (currentPageIndex + 1) * itemsPerPage) as card (card.name)}
                  <div class="flex flex-col bg-brand-offwhite p-3 rounded-2xl border-2 border-brand-dark shadow-[2px_2px_0_var(--color-brand-dark)] hover:scale-105 transition-transform duration-200">
                    <img 
                      src={card.image} 
                      alt={card.name} 
                      class="w-full h-28 sm:h-32 object-contain rounded-lg border-2 border-brand-dark mb-3 bg-white"
                    >
                    <h4 class="text-sm md:text-base font-black uppercase mb-1 leading-tight text-center" style="color: {card.color}; text-shadow: 1px 1px 0px #1c1c1c; -webkit-text-stroke: 0.5px #1c1c1c;">
                      {card.name}
                    </h4>
                    <p class="text-[10px] md:text-xs font-semibold text-gray-800 leading-snug text-center">
                      {card.desc}
                    </p>
                  </div>
                {/each}
              </div>

              <!-- Navigation Controls -->
              <div class="flex items-center justify-center gap-4 bg-white px-4 py-2 border-4 border-brand-dark rounded-full shadow-[4px_4px_0_var(--color-brand-dark)] self-center mt-2">
                <button 
                  class="w-10 h-10 bg-accent-blue rounded-full border-2 border-brand-dark flex items-center justify-center text-white text-xl font-black hover:-translate-x-1 transition-transform active:scale-90"
                  onclick={() => prevPage()}
                >
                  &larr;
                </button>
                
                <span class="font-black text-brand-dark whitespace-nowrap min-w-16 text-center">
                  Hal {currentPageIndex + 1} / {totalPages}
                </span>

                <button 
                  class="w-10 h-10 bg-accent-red rounded-full border-2 border-brand-dark flex items-center justify-center text-white text-xl font-black hover:translate-x-1 transition-transform active:scale-90"
                  onclick={() => nextPage()}
                >
                  &rarr;
                </button>
              </div>

            </div>
          </div>
        {/if}

      </div>
    </div>
  </div>
{/if}

<style>
  .custom-scrollbar::-webkit-scrollbar {
    width: 12px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 8px;
    border-left: 2px solid #1c1c1c;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #1c1c1c;
    border-radius: 8px;
  }
</style>
