<script lang="ts">
  import CardGuideItem from '$lib/components/instructions/CardGuideItem.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { cardGuides } from '$lib/data/cardGuides';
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

  // Pagination State (2 cards on mobile for large clear view with plenty of spacing, 4 on tablet, 6 on desktop)
  let innerWidth = $state(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  let itemsPerPage = $derived(innerWidth < 640 ? 2 : innerWidth < 768 ? 4 : 6);
  let currentPageIndex = $state(0);
  let totalPages = $derived(Math.ceil(cardGuides.length / itemsPerPage));

  function nextPage() {
    audio.playHover();
    currentPageIndex = (currentPageIndex + 1) % totalPages;
  }

  function prevPage() {
    audio.playHover();
    currentPageIndex = (currentPageIndex - 1 + totalPages) % totalPages;
  }
</script>

<svelte:window bind:innerWidth />

<Modal
  {isOpen}
  onclose={handleClose}
  backdropClass="bg-black/60 backdrop-blur-sm"
  class="shadow-chunky-xl h-[88vh] w-full max-w-4xl bg-[#F9F9F9]! p-0! md:h-auto md:max-h-[90vh]"
>
  <!-- Header -->
  <div
    class="bg-brand-red border-brand-dark relative flex items-center rounded-t-[1.3rem] border-b-4 p-4 sm:p-6"
  >
    <h2
      class="text-shadow-chunky mb-0 text-2xl font-black tracking-wider text-white uppercase sm:text-3xl md:text-4xl"
    >
      Cara Bermain
    </h2>
    <button
      class="border-brand-dark hover:bg-accent-yellow text-brand-dark absolute right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 bg-white text-xl font-black shadow-[4px_4px_0px_var(--color-brand-dark)] transition-all active:translate-y-1 active:shadow-none sm:right-6 sm:h-12 sm:w-12 sm:text-2xl"
      onclick={handleClose}
      title="Tutup"
    >
      ✕
    </button>
  </div>

  <!-- Navigation Tabs -->
  <div
    class="border-brand-dark text-brand-dark hide-scrollbar flex shrink-0 overflow-x-auto border-b-4 bg-white text-sm font-black uppercase md:text-lg"
  >
    <button
      class="border-brand-dark flex-1 border-r-4 px-3 py-3 whitespace-nowrap transition-colors hover:bg-gray-100 sm:px-4 sm:py-3.5 md:px-6 md:py-4 {activeTab ===
      'goal'
        ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]'
        : ''}"
      onclick={() => {
        audio.playHover();
        activeTab = 'goal';
      }}
    >
      🎯 Tujuan Game
    </button>
    <button
      class="border-brand-dark flex-1 border-r-4 px-3 py-3 whitespace-nowrap transition-colors hover:bg-gray-100 sm:px-4 sm:py-3.5 md:px-6 md:py-4 {activeTab ===
      'turn'
        ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]'
        : ''}"
      onclick={() => {
        audio.playHover();
        activeTab = 'turn';
      }}
    >
      🔄 Cara Jalan
    </button>
    <button
      class="flex-1 px-3 py-3 whitespace-nowrap transition-colors hover:bg-gray-100 sm:px-4 sm:py-3.5 md:px-6 md:py-4 {activeTab ===
      'cards'
        ? 'bg-accent-yellow hover:bg-accent-yellow shadow-[inset_0_-4px_0_var(--color-brand-dark)]'
        : ''}"
      onclick={() => {
        audio.playHover();
        activeTab = 'cards';
      }}
    >
      🃏 Penjelasan Kartu
    </button>
  </div>

  <!-- Content Area -->
  <div
    class="text-brand-dark custom-scrollbar flex-1 overflow-y-auto bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9IiNjY2MiLz48L3N2Zz4=')] p-4 pb-12 text-base font-bold sm:p-6 sm:pb-8 sm:text-lg md:p-8 md:text-xl"
  >
    {#if activeTab === 'goal'}
      <div class="animate-in fade-in slide-in-from-bottom-4 space-y-6">
        <div
          class="border-brand-dark rounded-2xl border-4 bg-white p-5 shadow-[4px_4px_0_var(--color-brand-dark)] sm:p-6"
        >
          <h3
            class="text-brand-red text-shadow-chunky mb-3 text-2xl font-black uppercase sm:mb-4 sm:text-3xl"
          >
            Inti Permainan
          </h3>
          <p class="leading-relaxed">
            Berdasarkan prinsip **Russian Roulette**, pemain akan secara
            bergiliran mengambil kartu dari tumpukan (Deck) di tengah meja.
          </p>
          <br />
          <p class="leading-relaxed">
            Jika kamu mengambil kartu <span class="text-brand-red font-black"
              >EXPLODING KITTEN</span
            >, kamu <strong>MELEDAK, MATI, DAN KALAH!</strong>
          </p>
          <p class="mt-2 leading-relaxed">
            Pemain terakhir yang bertahan hidup adalah <strong
              >PEMENANGNYA</strong
            >.
          </p>
        </div>

        <div
          class="border-brand-dark flex items-center gap-4 rounded-2xl border-4 bg-white p-5 shadow-[4px_4px_0_var(--color-brand-dark)] sm:gap-6 sm:p-6"
        >
          <img
            src="/cards/exploding_kitten.jpg"
            alt="Exploding Kitten"
            class="border-brand-dark w-24 rotate-3 rounded-xl border-4 sm:w-32"
          />
          <div>
            <h3 class="mb-1 text-xl font-black uppercase sm:mb-2 sm:text-2xl">
              Hindari Ledakan!
            </h3>
            <p class="text-sm sm:text-base">
              Semua kartu lain di dalam tumpukan berguna untuk membantumu
              menghindari atau memindahkan kartu Exploding Kitten ke orang lain.
            </p>
          </div>
        </div>
      </div>
    {/if}

    {#if activeTab === 'turn'}
      <div class="animate-in fade-in slide-in-from-bottom-4 space-y-6">
        <div
          class="border-brand-dark rounded-2xl border-4 bg-white p-5 shadow-[4px_4px_0_var(--color-brand-dark)] sm:p-6"
        >
          <h3
            class="text-accent-blue text-shadow-chunky mb-3 text-2xl font-black uppercase sm:mb-4 sm:text-3xl"
          >
            Giliranmu
          </h3>
          <ol
            class="list-inside list-decimal space-y-3 text-sm sm:space-y-4 sm:text-base md:text-lg"
          >
            <li>
              <strong>(Opsional) Mainkan Kartu:</strong> Kamu bisa memainkan kartu
              sebanyak apapun dari tanganmu dengan menaruhnya di tumpukan buangan
              (Discard Pile) dan menjalankan efeknya.
            </li>
            <li>
              <strong>Akhiri Giliran:</strong> Kamu <strong>WAJIB</strong> mengakhiri
              giliranmu dengan mengambil satu kartu dari tumpukan (Draw Pile) ke tanganmu.
            </li>
          </ol>
          <div
            class="border-brand-dark text-brand-dark mt-6 flex items-start gap-2 rounded-xl border-2 bg-yellow-100 p-4 text-sm sm:text-base"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              class="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
            >
              <path
                d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"
              />
            </svg>
            <div>
              <strong>Catatan:</strong> Tidak seperti game lain, mengambil kartu di
              sini berarti MENGAKHIRI giliranmu, bukan memulainya!
            </div>
          </div>
        </div>
      </div>
    {/if}

    {#if activeTab === 'cards'}
      <div
        class="animate-in fade-in slide-in-from-bottom-4 flex flex-col items-center pb-6 sm:pb-8"
      >
        <h3
          class="mb-3 text-center text-xl font-black uppercase sm:text-2xl md:mb-6 md:text-3xl"
        >
          Panduan Kartu Resmi
        </h3>

        <div
          class="border-brand-dark shadow-chunky relative mb-6 flex w-full flex-col rounded-3xl border-4 bg-white p-3.5 sm:mb-8 sm:p-5 md:p-6"
        >
          <div
            class="grid w-full grid-cols-1 gap-3.5 pb-4 sm:grid-cols-2 sm:gap-4 sm:pb-8 md:grid-cols-3 md:gap-6"
          >
            {#each cardGuides.slice(currentPageIndex * itemsPerPage, (currentPageIndex + 1) * itemsPerPage) as card (card.name)}
              <CardGuideItem {card} />
            {/each}
          </div>

          <!-- Navigation Controls -->
          <div
            class="border-brand-dark mt-2 flex items-center justify-center gap-4 self-center rounded-full border-4 bg-white px-4 py-2 shadow-[4px_4px_0_var(--color-brand-dark)]"
          >
            <button
              class="bg-accent-blue border-brand-dark flex h-10 w-10 items-center justify-center rounded-full border-2 text-xl font-black text-white transition-transform hover:-translate-x-1 active:scale-90"
              onclick={() => prevPage()}
            >
              &larr;
            </button>

            <span
              class="text-brand-dark min-w-16 text-center font-black whitespace-nowrap"
            >
              Hal {currentPageIndex + 1} / {totalPages}
            </span>

            <button
              class="bg-accent-red border-brand-dark flex h-10 w-10 items-center justify-center rounded-full border-2 text-xl font-black text-white transition-transform hover:translate-x-1 active:scale-90"
              onclick={() => nextPage()}
            >
              &rarr;
            </button>
          </div>
        </div>
      </div>
    {/if}
  </div>
</Modal>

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
