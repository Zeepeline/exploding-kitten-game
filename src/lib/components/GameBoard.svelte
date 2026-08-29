<script lang="ts">
  import Modal from '$lib/components/ui/Modal.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import { untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  // Import Child Components
  import CardDetailSidebar from './game/CardDetailSidebar.svelte';
  import ChatWidget from './game/ChatWidget.svelte';
  import DevMenu from './game/DevMenu.svelte';
  import GameSetupAnimation from './game/GameSetupAnimation.svelte';
  import HistorySidebar from './game/HistorySidebar.svelte';
  import OpponentsList from './game/OpponentsList.svelte';
  import PendingActionModal from './game/PendingActionModal.svelte';
  import PlayerControls from './game/PlayerControls.svelte';
  import PlayerHand from './game/PlayerHand.svelte';
  import TableCenter from './game/TableCenter.svelte';
  import YourTurnBanner from './game/YourTurnBanner.svelte';
  import ExplosionBanner from './game/ExplosionBanner.svelte';

  // Game Setup Cinematic State
  let isSettingUp = $state(true);

  // Exit Game Modal State
  let isExitModalOpen = $state(false);

  // Turn Banner State
  let showYourTurnBanner = $state(false);
  let previousTurnId = $state<string | null>(null);

  // Interaksi State
  let selectedCards = $state<string[]>([]);
  let selectedTargetId = $state<string>('');
  // let isInstructionsOpen = $state(false);
  let isDevMenuOpen = $state(false);

  // Ambil detail kartu dari kartu yang sedang dipilih (yang terakhir dipilih)
  let detailCard = $derived(
    selectedCards.length > 0
      ? (gameStore.localPlayer.hand.find(
          (c) => c.id === selectedCards[selectedCards.length - 1]
        ) ?? null)
      : null
  );

  let needsTarget = $derived(false);

  // Mobile Detail Modal State
  let mobileDetailCardId = $state<string | null>(null);
  let mobileDetailCard = $derived(
    mobileDetailCardId
      ? gameStore.localPlayer.hand.find((c) => c.id === mobileDetailCardId) ||
          gameStore.state.discardPile.find((c) => c.id === mobileDetailCardId)
      : null
  );

  let drawnCardPopup = $state<{
    id: string;
    type: string;
    name?: string;
  } | null>(null);
  let drawnCardTitle = $state('DRAWN!');

  $effect(() => {
    if (gameStore.state.lastDrawnCard) {
      untrack(() => {
        drawnCardPopup = gameStore.state.lastDrawnCard || null;
        drawnCardTitle = gameStore.state.actionLog?.message.includes('mencuri')
          ? 'STOLEN!'
          : 'DRAWN!';
        setTimeout(() => {
          drawnCardPopup = null;
          gameStore.state.lastDrawnCard = null;
        }, 1500);
      });
    }
  });

  // Check Turn Change for Banner
  $effect(() => {
    const currentTurn = gameStore.currentPlayer.id;
    if (currentTurn !== previousTurnId) {
      if (currentTurn === gameStore.localPlayer.id) {
        showYourTurnBanner = true;
        audio.playHover(); // Play a sound when it's your turn
        setTimeout(() => {
          showYourTurnBanner = false;
        }, 2000);
      }
      previousTurnId = currentTurn;
    }
  });

  // Clear action log automatically after 3 seconds
  $effect(() => {
    if (gameStore.state.actionLog) {
      const timer = setTimeout(() => {
        gameStore.state.actionLog = null;
      }, 3000);
      return () => clearTimeout(timer);
    }
  });

  function handleDraw() {
    if (gameStore.localPlayer.isBot) {
      return;
    }
    if (gameStore.currentPlayer.id !== gameStore.localPlayer.id) {
      alert(
        `Bukan giliranmu! Sekarang giliran ${gameStore.currentPlayer.name}.`
      );
      return;
    }

    // Default action: draw a card
    try {
      gameStore.drawCard(gameStore.localPlayer.id);
      selectedCards = [];
    } catch (e) {
      console.error('[handleDraw] Error:', e);
      alert((e as Error).message);
    }
  }

  function handlePlayCards() {
    if (selectedCards.length === 0) return;
    try {
      audio.playDraw();
      gameStore.playCards(
        gameStore.localPlayer.id,
        selectedCards,
        selectedTargetId
      );
      selectedCards = [];
      selectedTargetId = '';
    } catch (e) {
      alert((e as Error).message);
    }
  }

  let isShuffling = $state(false);
  let lastActionCount = 0;

  $effect(() => {
    if (gameStore.state.actionHistory.length > lastActionCount) {
      const newActions = gameStore.state.actionHistory.slice(lastActionCount);
      lastActionCount = gameStore.state.actionHistory.length;

      const hasShuffle = newActions.some(
        (a) =>
          a.message.toLowerCase().includes('shuffle') ||
          a.message.toLowerCase().includes('diacak')
      );

      if (hasShuffle) {
        isShuffling = true;
        setTimeout(() => {
          isShuffling = false;
        }, 800);
      }
    }
  });
</script>

<div
  class="relative flex h-dvh w-screen flex-col overflow-hidden bg-transparent md:flex-row"
>
  <!-- Detail Kartu Sidebar (Kiri) -->
  <CardDetailSidebar {detailCard} />

  <!-- Main Game Area -->
  <div
    class="relative mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:p-6"
  >
    <PendingActionModal />
    <ExplosionBanner />
    <DevMenu isOpen={isDevMenuOpen} onClose={() => (isDevMenuOpen = false)} />
    <ChatWidget />

    <div class="absolute top-4 left-4 z-50 flex gap-3 md:top-6 md:left-6">
      <!-- Exit Button -->
      <button
        class="text-brand-dark border-brand-dark flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 bg-white font-serif text-xl font-black shadow-[4px_4px_0_var(--color-brand-dark)] transition-all hover:scale-110 active:scale-95 active:shadow-none md:h-12 md:w-12 md:text-2xl"
        onclick={() => {
          audio.playHover();
          isExitModalOpen = true;
        }}
        title="Akhiri Permainan"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="text-accent-red h-5 w-5 md:h-6 md:w-6"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
      </button>

      <!-- Dev Menu Trigger (Only visible if dev mode is enabled) -->
      {#if gameStore.state.isDevMode}
        <button
          class="border-brand-dark flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 bg-purple-600 text-xl font-black text-white shadow-[4px_4px_0_var(--color-brand-dark)] transition-all hover:scale-110 active:scale-95 active:shadow-none md:h-12 md:w-12 md:text-2xl"
          onclick={() => (isDevMenuOpen = true)}
          title="Buka Menu Developer"
        >
          🛠️
        </button>
      {/if}
    </div>

    <!-- Info / Rules Button (Moved here from center table) -->
    <button
      class="text-brand-dark border-brand-dark absolute top-4 right-4 z-50 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 bg-white font-serif text-xl font-black italic shadow-[4px_4px_0_var(--color-brand-dark)] transition-all hover:scale-110 active:scale-95 active:shadow-none md:top-6 md:right-6 md:h-12 md:w-12 md:text-2xl"
      onclick={() => {
        audio.playHover();
        // isInstructionsOpen = true;
      }}
      title="Panduan Bermain"
    >
      i
    </button>

    <!-- OPPONENTS AREA (Outside Table) -->
    <div
      class="z-10 mb-4 flex w-full shrink-0 flex-row justify-around px-4 md:px-12"
    >
      <OpponentsList
        {needsTarget}
        {selectedTargetId}
        onSelectTarget={(id) => (selectedTargetId = id)}
      />
    </div>

    <!-- TABLE AREA: Center -->
    <div
      class="relative min-h-[62.5px] flex-1 overflow-hidden bg-transparent md:min-h-31.25"
    >
      <TableCenter
        {isShuffling}
        bind:selectedCards
        {selectedTargetId}
        {needsTarget}
        onSelectMobileDetail={(id) => (mobileDetailCardId = id)}
        onDraw={handleDraw}
        onPlayCards={handlePlayCards}
      />
    </div>

    {#if gameStore.localPlayer.deployedBarkingKitten}
      <div
        class="bg-brand-red border-brand-dark pointer-events-none absolute bottom-40 left-1/2 z-50 flex -translate-x-1/2 animate-bounce items-center gap-2 rounded-full border-2 p-2 px-4 whitespace-nowrap text-white shadow-[4px_4px_0px_var(--color-brand-dark)] md:bottom-48"
      >
        <span class="text-xl">🐶</span>
        <span class="text-sm font-extrabold tracking-wide md:text-base"
          >Jebakan Barking Kitten Aktif!</span
        >
      </div>
    {/if}

    <PlayerHand
      bind:selectedCards
      onlongpress={(id) => (mobileDetailCardId = id)}
    />

    <PlayerControls bind:selectedCards />
  </div>

  <!-- History Sidebar (Kanan) -->
  <HistorySidebar />

  <!-- Mobile Detail Modal -->
  {#if mobileDetailCard}
    <Modal
      isOpen={true}
      onclose={() => (mobileDetailCardId = null)}
      backdropClass="bg-black/60 backdrop-blur-sm"
      class="border-brand-dark shadow-chunky-xl flex w-full max-w-sm flex-col items-center rounded-3xl border-[6px] p-6"
    >
      <button
        class="bg-accent-red border-brand-dark absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border-4 text-xl font-extrabold text-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none"
        onclick={() => (mobileDetailCardId = null)}
      >
        ✕
      </button>
      <PlayingCard
        type={mobileDetailCard.type}
        class="border-brand-dark mt-4 mb-6 w-56 rounded-2xl border-4 shadow-[4px_4px_0px_var(--color-brand-dark)]"
        alt={mobileDetailCard.type}
      />
      <h3
        class="text-brand-dark mb-3 w-full px-2 text-center text-3xl leading-tight font-extrabold wrap-break-word uppercase"
      >
        {mobileDetailCard.name || mobileDetailCard.type}
      </h3>
      {#if mobileDetailCard.description}
        <div
          class="border-brand-dark relative mt-4 w-full rounded-2xl border-4 bg-white p-4 shadow-[4px_4px_0px_var(--color-brand-dark)]"
        >
          <span
            class="bg-accent-yellow text-brand-dark border-brand-dark absolute -top-3.5 left-1/2 -translate-x-1/2 -rotate-2 rounded-full border-[3px] px-3 py-0.5 text-sm font-black"
            >INFO KARTU</span
          >
          <p
            class="text-brand-gray mt-1 w-full text-center text-lg leading-snug font-extrabold wrap-break-word"
          >
            {mobileDetailCard.description}
          </p>
        </div>
      {/if}
    </Modal>
  {/if}

  <!-- Drawn Card Popup Animation -->
  {#if drawnCardPopup}
    <div
      class="pointer-events-none fixed inset-0 z-160 flex items-center justify-center"
      transition:fade={{ duration: 150 }}
    >
      <!-- Dark backdrop behind the card -->
      <div class="pointer-events-none absolute inset-0 bg-black/60"></div>

      <div
        class="relative z-10 flex -translate-x-8 translate-y-8 -rotate-3 flex-col items-center md:-translate-x-16 md:translate-y-16"
        in:fly={{ y: 50, duration: 300, delay: 100 }}
        out:fly={{ y: -50, duration: 200 }}
      >
        <h2
          class="text-shadow-chunky mb-4 rotate-2 text-4xl font-extrabold tracking-wider text-white uppercase drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] md:text-5xl"
        >
          {drawnCardTitle}
        </h2>
        <PlayingCard
          type={drawnCardPopup.type}
          class="w-56 rounded-2xl border-[6px] border-white shadow-[0_0_30px_rgba(255,255,255,0.6)] drop-shadow-[0_10px_10px_rgba(0,0,0,0.6)] md:w-64"
          alt={drawnCardPopup.type}
        />
      </div>
    </div>
  {/if}

  <!-- Setup Cinematic Animation on Start -->
  {#if isSettingUp}
    <GameSetupAnimation
      onComplete={() => {
        isSettingUp = false;
        if (
          gameStore.state.status === 'playing' &&
          gameStore.currentPlayer.isBot
        ) {
          gameStore.triggerBotTurn();
        }
      }}
    />
  {/if}

  <!-- <ActionToast /> -->

  <!-- Your Turn Banner -->
  <YourTurnBanner show={showYourTurnBanner && !isSettingUp} />

  <!-- <InstructionsModal
    isOpen={isInstructionsOpen}
    onClose={() => (isInstructionsOpen = false)}
  /> -->

  <!-- Custom Exit Confirmation Modal -->
  <Modal
    isOpen={isExitModalOpen}
    onclose={() => (isExitModalOpen = false)}
    class="max-w-md p-6 text-center"
  >
    <div class="relative flex flex-col items-center">
      <span
        class="bg-accent-red border-brand-dark -rotate-2 rounded-full border-[3px] px-3.5 py-1 text-xs font-black text-white uppercase shadow-[2px_2px_0px_var(--color-brand-dark)]"
      >
        Konfirmasi Keluar
      </span>

      <h2
        class="text-brand-dark mt-3 text-2xl font-black tracking-tight uppercase md:text-3xl"
      >
        Keluar Permainan?
      </h2>

      <p class="text-brand-gray mt-2 text-xs font-bold md:text-sm">
        Permainan yang sedang berjalan akan dihentikan dan kamu akan kembali ke
        menu utama.
      </p>

      <div class="mt-6 flex w-full gap-3">
        <button
          type="button"
          class="border-brand-dark text-brand-dark flex-1 cursor-pointer rounded-xl border-3 bg-gray-200 py-3 text-xs font-black shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:bg-gray-300 active:translate-y-0.5 active:shadow-none"
          onclick={() => (isExitModalOpen = false)}
        >
          LANJUT MAIN
        </button>

        <button
          type="button"
          class="border-brand-dark bg-brand-red flex-1 cursor-pointer rounded-xl border-3 py-3 text-xs font-black text-white shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:bg-red-700 active:translate-y-0.5 active:shadow-none"
          onclick={() => {
            isExitModalOpen = false;
            gameStore.state.status = 'menu';
          }}
        >
          KELUAR GAME
        </button>
      </div>
    </div>
  </Modal>
</div>
