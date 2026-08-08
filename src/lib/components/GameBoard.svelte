<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import { getCardImage } from '$lib/utils/card';
  import { untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
// Import Child Components
  import ActionToast from './game/ActionToast.svelte';
  import InterruptionWindow from './game/InterruptionWindow.svelte';
  import OpponentsList from './game/OpponentsList.svelte';
  import PendingActionModal from './game/PendingActionModal.svelte';
  import PlayerControls from './game/PlayerControls.svelte';
  import PlayerHand from './game/PlayerHand.svelte';
  import YourTurnBanner from './game/YourTurnBanner.svelte';
  import InstructionsModal from './InstructionsModal.svelte';
  import DevMenu from './game/DevMenu.svelte';

  // Turn Banner State
  let showYourTurnBanner = $state(false);
  let previousTurnId = $state<string | null>(null);

  // Interaksi State
  let selectedCards = $state<string[]>([]);
  let selectedTargetId = $state<string>('');
  let isInstructionsOpen = $state(false);
  let isDevMenuOpen = $state(false);
  
  // Ambil detail kartu dari kartu yang sedang dipilih (yang terakhir dipilih)
  let detailCard = $derived(
    selectedCards.length > 0 
      ? gameStore.localPlayer.hand.find(c => c.id === selectedCards[selectedCards.length - 1]) 
      : null
  );

  let needsTarget = $derived(
    selectedCards.length > 0 && 
    (['Favor', 'TargetedAttack', 'Mark', 'CurseOfTheCatButt'].includes(gameStore.localPlayer.hand.find(c => c.id === selectedCards[0])?.type || '') || selectedCards.length === 2)
  );

  // Mobile Detail Modal State
  let mobileDetailCardId = $state<string | null>(null);
  let mobileDetailCard = $derived(
    mobileDetailCardId 
      ? gameStore.localPlayer.hand.find(c => c.id === mobileDetailCardId) ||
        gameStore.state.discardPile.find(c => c.id === mobileDetailCardId)
      : null
  );

  let drawnCardPopup = $state<{id: string, type: string, name?: string} | null>(null);
  let drawnCardTitle = $state("DRAWN!");
  
  $effect(() => {
    if (gameStore.state.lastDrawnCard) {
      untrack(() => {
        drawnCardPopup = gameStore.state.lastDrawnCard || null;
        drawnCardTitle = gameStore.state.actionLog?.message.includes('mencuri') ? 'STOLEN!' : 'DRAWN!';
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
      alert(`Bukan giliranmu! Sekarang giliran ${gameStore.currentPlayer.name}.`);
      return;
    }
    
    // Default action: draw a card
    try {
      gameStore.drawCard(gameStore.localPlayer.id);
      selectedCards = [];
    } catch (e) {
      console.error("[handleDraw] Error:", e);
      alert((e as Error).message);
    }
  }

  function handlePlayCards() {
    if (selectedCards.length === 0) return;
    try {
      audio.playDraw();
      gameStore.playCards(gameStore.localPlayer.id, selectedCards, selectedTargetId);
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
      
      const hasShuffle = newActions.some(a => 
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

<div class="h-screen w-screen bg-transparent flex flex-col md:flex-row overflow-hidden relative">
  <!-- Detail Kartu Sidebar (Kiri) -->
  <div class="hidden lg:flex w-88 xl:w-104 bg-brand-offwhite border-r-[6px] border-brand-dark flex-col h-screen shadow-[6px_0px_15px_rgba(0,0,0,0.1)] z-20 shrink-0 p-4 xl:p-6 items-center justify-start transition-all">
    <div class="w-full bg-accent-blue border-b-4 border-brand-dark pb-2 mb-6">
      <h2 class="text-white font-extrabold text-2xl xl:text-3xl m-0 uppercase tracking-wide text-shadow-chunky text-center">Detail Kartu</h2>
    </div>
    {#if detailCard}
      <div class="flex flex-col items-center animate-in fade-in zoom-in duration-200 w-full px-2">
        <img src={getCardImage(detailCard.type)} class="w-72 xl:w-80 rounded-2xl border-4 xl:border-[6px] border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] xl:shadow-[6px_6px_0px_var(--color-brand-dark)] mb-6 xl:mb-8" alt={detailCard.type} />
        <h3 class="text-2xl xl:text-4xl font-extrabold text-brand-dark text-center uppercase leading-tight mb-3 xl:mb-4 wrap-break-word w-full px-2">{detailCard.name || detailCard.type}</h3>
        {#if detailCard.description}
          <div class="mt-2 w-full max-w-[90%] bg-white p-3 xl:p-4 rounded-2xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] relative">
            <span class="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent-yellow text-brand-dark font-black text-xs xl:text-sm px-3 py-0.5 rounded-full border-[3px] border-brand-dark -rotate-2">INFO KARTU</span>
            <p class="text-center font-extrabold text-brand-gray text-base xl:text-lg wrap-break-word w-full mt-2 leading-snug">{detailCard.description}</p>
          </div>
        {/if}
      </div>
    {:else}
      <p class="text-brand-gray font-bold text-center italic mt-10">Pilih kartu untuk melihat detailnya.</p>
    {/if}
  </div>

  <!-- Main Game Area -->
  <div class="flex flex-col h-full overflow-hidden pb-4 p-4 md:p-6 relative max-w-5xl mx-auto w-full">
  
    <PendingActionModal />
    <DevMenu isOpen={isDevMenuOpen} onClose={() => isDevMenuOpen = false} />

    <div class="absolute top-4 left-4 md:top-6 md:left-6 z-50 flex gap-3">
      <!-- Exit Button -->
      <button 
        class="w-10 h-10 md:w-12 md:h-12 bg-white text-brand-dark font-black font-serif border-4 border-brand-dark rounded-full shadow-[4px_4px_0_var(--color-brand-dark)] text-xl md:text-2xl hover:scale-110 active:scale-95 active:shadow-none transition-all flex items-center justify-center cursor-pointer"
        onclick={() => confirm('Yakin ingin mengakhiri permainan?') && (gameStore.state.status = 'menu')}
        title="Akhiri Permainan"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 md:w-6 md:h-6 text-accent-red">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
      </button>

      <!-- Dev Menu Button -->
      <button 
        class="w-10 h-10 md:w-12 md:h-12 bg-green-400 text-brand-dark font-black border-4 border-brand-dark rounded-full shadow-[4px_4px_0_var(--color-brand-dark)] text-xl md:text-2xl hover:scale-110 hover:bg-green-300 active:scale-95 active:shadow-none transition-all flex items-center justify-center cursor-pointer"
        onclick={() => isDevMenuOpen = true}
        title="Buka Dev Menu"
      >
        🐞
      </button>
    </div>

    <!-- Info Button -->
    <button 
      class="absolute top-4 right-4 md:top-6 md:right-6 z-50 w-10 h-10 md:w-12 md:h-12 bg-white text-brand-dark font-black font-serif italic border-4 border-brand-dark rounded-full shadow-[4px_4px_0_var(--color-brand-dark)] text-xl md:text-2xl hover:scale-110 active:scale-95 active:shadow-none transition-all flex items-center justify-center cursor-pointer"
      onclick={() => { audio.playHover(); isInstructionsOpen = true; }}
      title="Panduan Bermain"
    >
      i
    </button>

    <!-- Mobile History Log (visible below lg) -->
    <div class="lg:hidden h-24 mb-3 bg-brand-offwhite border-[3px] border-brand-dark rounded-xl shadow-[4px_4px_0px_var(--color-brand-dark)] overflow-y-auto p-2 flex flex-col gap-2 shrink-0">
      {#if gameStore.state.actionHistory.length === 0}
        <div class="flex h-full items-center justify-center">
          <p class="text-brand-gray font-bold text-xs italic m-0">Belum ada aksi.</p>
        </div>
      {:else}
        {#each gameStore.state.actionHistory.slice().reverse() as log (log.id)}
          <div class="flex justify-between items-center bg-white p-1.5 px-3 rounded-lg border-2 border-brand-dark">
            <span class="font-bold text-xs md:text-sm text-brand-dark">{log.message}</span>
            <span class="text-[10px] text-brand-gray font-semibold ml-2">{new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
        {/each}
      {/if}
    </div>


    <!-- OPPONENTS AREA (Outside Table) -->
    <div class="flex flex-row justify-around w-full px-4 md:px-12 mb-4 z-10 shrink-0">
      <OpponentsList 
        {needsTarget} 
        selectedTargetId={selectedTargetId} 
        onSelectTarget={(id) => selectedTargetId = id} 
      />
    </div>

    <!-- TABLE AREA: Center -->
    <div class="relative flex-1 min-h-[62.5px] md:min-h-31.25 bg-transparent overflow-hidden">
      
      <!-- Info button moved to Main Game Area -->


      <InterruptionWindow />

      <!-- Center Table: Draw & Discard Piles -->
      <div class="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
        <div class="flex flex-row gap-12 md:gap-24 justify-center items-center">
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div class="w-28 h-40 md:w-36 md:h-52 rounded-2xl relative flex flex-col justify-center items-center shadow-chunky-lg transition-all duration-200 border-chunky rotate-[-15deg] {gameStore.currentPlayer.id === gameStore.localPlayer.id ? 'bg-brand-red cursor-pointer pointer-events-auto hover:-translate-y-1 hover:shadow-chunky-xl active:translate-y-0.5 active:shadow-[4px_4px_0px_rgba(0,0,0,0.4)]' : 'bg-[#a32222] opacity-80 cursor-not-allowed pointer-events-auto'} {isShuffling ? 'shuffling-deck' : ''}"
            onmouseenter={() => gameStore.currentPlayer.id === gameStore.localPlayer.id && audio.playHover()}
            onclick={() => { 
              if (gameStore.currentPlayer.id === gameStore.localPlayer.id) audio.playDraw(); 
              handleDraw(); 
            }} 
            title="Ambil Kartu (Akhiri Giliran)">
            
            {#if isShuffling}
              <div class="absolute inset-[-80px] z-50 flex items-center justify-center pointer-events-none overflow-visible">
                <!-- Smoke puff 1 -->
                <div class="absolute w-40 h-40 bg-white/95 rounded-full blur-xl animate-ping" style="animation-duration: 0.4s;"></div>
                <!-- Smoke puff 2 -->
                <div class="absolute w-56 h-56 bg-gray-200/90 rounded-full blur-2xl animate-pulse"></div>
                <!-- Action lines / Spin -->
                <div class="absolute w-64 h-64 border-[16px] border-transparent border-t-white border-b-gray-300 rounded-full animate-spin" style="animation-duration: 0.15s;"></div>
                <!-- Emojis -->
                <div class="absolute text-5xl animate-bounce" style="transform: translate(-40px, -30px); animation-duration: 0.2s;">💨</div>
                <div class="absolute text-6xl animate-bounce" style="animation-delay: 0.1s; transform: translate(40px, 20px); animation-duration: 0.2s;">💨</div>
                <div class="absolute text-4xl animate-bounce" style="animation-delay: 0.05s; transform: translate(0px, -50px); animation-duration: 0.15s;">🌪️</div>
              </div>
            {/if}

            <div class="absolute inset-0 z-1 border-4 md:border-[6px] border-brand-dark rounded-2xl overflow-hidden bg-white">
              <img src="/cards/card_back.png" class="w-full h-full object-cover hover:scale-105 transition-transform" alt="Deck" />
            </div>
            <span class="absolute -top-3 -right-3 md:-top-4 md:-right-4 bg-accent-yellow text-brand-dark w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-full font-extrabold text-base md:text-lg border-[3px] border-brand-dark z-10">{gameStore.state.deck.length}</span>
            <div class="absolute -bottom-7 md:-bottom-9 left-1/2 -translate-x-1/2 z-20 font-extrabold text-lg md:text-xl tracking-widest text-brand-dark bg-white py-1 px-3 md:px-4 border-[3px] border-brand-dark rounded-xl -rotate-2 whitespace-nowrap">DRAW</div>
          </div>
          <!-- Discard pile (Top card) -->
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div 
            class="w-28 h-40 md:w-36 md:h-52 relative flex items-center justify-center {selectedCards.length > 0 ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'}"
            onclick={() => {
              if (selectedCards.length > 0) {
                if (needsTarget && !selectedTargetId) return;
                handlePlayCards();
              }
            }}
          >
            {#if gameStore.state.discardPile.length > 0}
              {@const topCard = gameStore.state.discardPile[gameStore.state.discardPile.length - 1]}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
              <img 
                src={getCardImage(topCard.type)} 
                class="absolute w-28 h-40 md:w-36 md:h-52 rounded-2xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] pointer-events-auto cursor-pointer hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] rotate-[15deg] transition-all {selectedCards.length > 0 ? 'ring-[6px] ring-accent-green ring-offset-2 ring-offset-transparent scale-105' : ''}" 
                alt={topCard.type}
                onclick={(e) => {
                  if (selectedCards.length > 0) {
                    e.stopPropagation();
                    if (needsTarget && !selectedTargetId) return;
                    handlePlayCards();
                  } else {
                    mobileDetailCardId = topCard.id;
                  }
                }}
              />
            {:else}
              <!-- If discard pile is empty but cards are selected, show a placeholder slot to click -->
              <div class="absolute inset-0 rounded-2xl border-4 border-dashed border-brand-dark/40 flex items-center justify-center text-brand-dark/40 font-bold bg-black/5 pointer-events-auto">
                TAP BUANG
              </div>
            {/if}
          </div>
        </div>
      </div>
    </div>

    {#if gameStore.localPlayer.deployedBarkingKitten}
      <div class="absolute bottom-40 md:bottom-48 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-brand-red text-white p-2 px-4 rounded-full border-2 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] animate-bounce pointer-events-none whitespace-nowrap">
        <span class="text-xl">🐶</span>
        <span class="font-extrabold text-sm md:text-base tracking-wide">Jebakan Barking Kitten Aktif!</span>
      </div>
    {/if}

    <PlayerHand bind:selectedCards onlongpress={(id) => mobileDetailCardId = id} />

    <PlayerControls bind:selectedCards bind:selectedTargetId />

  </div>


  <!-- Mobile Detail Modal -->
  {#if mobileDetailCard}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div 
      class="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onclick={() => mobileDetailCardId = null}
      transition:fade={{duration: 200}}
    >
      <div 
        class="bg-brand-offwhite w-full max-w-sm rounded-3xl border-[6px] border-brand-dark p-6 flex flex-col items-center shadow-chunky-xl"
        onclick={(e) => e.stopPropagation()}
        in:fly={{ y: 50, duration: 300 }}
      >
        <button 
          class="absolute top-4 right-4 bg-accent-red text-white w-10 h-10 rounded-full border-4 border-brand-dark font-extrabold text-xl flex items-center justify-center shadow-[2px_2px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none"
          onclick={() => mobileDetailCardId = null}
        >
          ✕
        </button>
        <img src={getCardImage(mobileDetailCard.type)} class="w-56 rounded-2xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] mb-6 mt-4" alt={mobileDetailCard.type} />
        <h3 class="text-3xl font-extrabold text-brand-dark text-center uppercase leading-tight mb-3 wrap-break-word w-full px-2">{mobileDetailCard.name || mobileDetailCard.type}</h3>
        {#if mobileDetailCard.description}
          <div class="mt-4 w-full bg-white p-4 rounded-2xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] relative">
            <span class="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent-yellow text-brand-dark font-black text-sm px-3 py-0.5 rounded-full border-[3px] border-brand-dark -rotate-2">INFO KARTU</span>
            <p class="text-center font-extrabold text-brand-gray text-lg wrap-break-word w-full mt-1 leading-snug">{mobileDetailCard.description}</p>
          </div>
        {/if}
      </div>
    </div>
  {/if}

<style>
  .shuffling-deck {
    animation: shuffle-shake 0.4s ease-in-out 2;
  }
  .shuffling-deck::before {
    content: "";
    position: absolute;
    inset: -6px; /* Match border size */
    background: white;
    background-image: url('/cards/card_back.png');
    background-size: cover;
    border-radius: inherit;
    border: 4px solid var(--color-brand-dark);
    z-index: -1;
    animation: shuffle-split-left 0.4s ease-in-out 2;
  }
  .shuffling-deck::after {
    content: "";
    position: absolute;
    inset: -6px;
    background: white;
    background-image: url('/cards/card_back.png');
    background-size: cover;
    border-radius: inherit;
    border: 4px solid var(--color-brand-dark);
    z-index: -2;
    animation: shuffle-split-right 0.4s ease-in-out 2;
  }
  @media (min-width: 768px) {
    .shuffling-deck::before, .shuffling-deck::after {
      border-width: 6px;
    }
  }

  :global(@keyframes shuffle-shake) {
    0%, 100% { transform: rotate(-15deg); }
    50% { transform: rotate(-15deg) translateY(10px); }
  }
  :global(@keyframes shuffle-split-left) {
    0%, 100% { transform: translateX(0) rotate(0); }
    50% { transform: translateX(-40px) rotate(-15deg) scale(0.9); }
  }
  :global(@keyframes shuffle-split-right) {
    0%, 100% { transform: translateX(0) rotate(0); }
    50% { transform: translateX(40px) rotate(15deg) scale(0.9); }
  }
</style>

  <!-- Drawn Card Popup Animation -->
  {#if drawnCardPopup}
    <div class="fixed inset-0 z-160 flex items-center justify-center pointer-events-none" transition:fade={{duration: 150}}>
      <!-- Dark backdrop behind the card -->
      <div class="absolute inset-0 bg-black/60 pointer-events-none"></div>
      
      <div class="flex flex-col items-center -translate-x-8 translate-y-8 md:-translate-x-16 md:translate-y-16 -rotate-3 relative z-10" in:fly={{ y: 50, duration: 300, delay: 100 }} out:fly={{ y: -50, duration: 200 }}>
        <h2 class="text-4xl md:text-5xl font-extrabold text-white text-shadow-chunky uppercase mb-4 tracking-wider rotate-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">{drawnCardTitle}</h2>
        <img src={getCardImage(drawnCardPopup.type)} class="w-56 md:w-64 rounded-2xl border-[6px] border-white shadow-[0_0_30px_rgba(255,255,255,0.6)] drop-shadow-[0_10px_10px_rgba(0,0,0,0.6)]" alt={drawnCardPopup.type} />
      </div>
    </div>
  {/if}

  <ActionToast />

  <!-- Your Turn Banner -->
  <YourTurnBanner show={showYourTurnBanner} />

  <InstructionsModal 
    isOpen={isInstructionsOpen} 
    onClose={() => isInstructionsOpen = false} 
  />
</div>