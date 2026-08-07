<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import { getCardImage } from '$lib/utils/card';
  import { untrack } from 'svelte';
  import { fade, fly } from 'svelte/transition';
// Import Child Components
  import HistorySidebar from './game/HistorySidebar.svelte';
  import InterruptionWindow from './game/InterruptionWindow.svelte';
  import OpponentsList from './game/OpponentsList.svelte';
  import PendingActionModal from './game/PendingActionModal.svelte';
  import PlayerControls from './game/PlayerControls.svelte';
  import PlayerHand from './game/PlayerHand.svelte';
  import YourTurnBanner from './game/YourTurnBanner.svelte';

  // Turn Banner State
  let showYourTurnBanner = $state(false);
  let previousTurnId = $state<string | null>(null);

  // Interaksi State
  let selectedCards = $state<string[]>([]);
  let selectedTargetId = $state<string>('');
  
  // Ambil detail kartu dari kartu yang sedang dipilih (yang terakhir dipilih)
  let detailCard = $derived(
    selectedCards.length > 0 
      ? gameStore.localPlayer.hand.find(c => c.id === selectedCards[selectedCards.length - 1]) 
      : null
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
</script>

<div class="h-screen w-screen bg-brand-light flex flex-col md:flex-row overflow-hidden relative">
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

    <!-- Header Bar -->
    <div class="flex flex-col md:flex-row justify-between items-center bg-white border-chunky p-3 md:px-8 rounded-2xl shadow-[6px_6px_0px_var(--color-brand-dark)] mb-2 md:mb-4 gap-2 md:gap-0 z-10 relative shrink-0">
      <div class="flex items-center gap-3 md:gap-4 w-full md:w-auto justify-between md:justify-start">
        <button 
          class="bg-brand-dark text-white p-2 px-3 md:px-4 font-extrabold border-2 border-transparent rounded-xl shadow-[3px_3px_0px_rgba(0,0,0,0.3)] active:translate-y-0.5 active:shadow-none hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_rgba(0,0,0,0.3)] hover:bg-accent-red transition-all text-xs md:text-sm uppercase shrink-0"
          onclick={() => confirm('Yakin ingin mengakhiri permainan?') && (gameStore.state.status = 'menu')}
          title="Akhiri Permainan"
        >
          <span class="hidden md:inline">Akhiri</span>
          <span class="md:hidden">Keluar</span>
        </button>
        <h1 class="text-xl md:text-3xl font-extrabold text-accent-red uppercase tracking-widest text-shadow-chunky m-0 text-center">Meja Permainan</h1>
        <!-- Placeholder div to balance flex on mobile -->
        <div class="w-16 md:hidden"></div> 
      </div>
      {#if gameStore.currentPlayer.id === gameStore.localPlayer.id}
        <p class="text-sm md:text-xl font-black text-brand-dark bg-[#4ade80] py-1.5 px-3 md:py-2 md:px-6 rounded-xl border-[3px] border-brand-dark rotate-2 m-0 text-center shadow-[4px_4px_0px_rgba(0,0,0,0.3)] animate-pulse">✨ GILIRANMU! ✨</p>
      {:else}
        <div class="flex items-center gap-2">
          <p class="text-sm md:text-xl font-bold text-brand-dark bg-accent-yellow py-1.5 px-3 md:py-2 md:px-6 rounded-xl border-[3px] border-brand-dark rotate-2 m-0 text-center">Menunggu {gameStore.currentPlayer.name}...</p>
          {#if gameStore.currentPlayer.isBot}
            <button 
              class="bg-accent-red text-white text-[10px] md:text-xs font-black px-2 md:px-3 py-1.5 rounded-lg border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_rgba(0,0,0,0.4)] active:translate-y-0.5 active:shadow-none cursor-pointer uppercase transition-all" 
              onclick={() => gameStore.forceSkipTurn()}
              title="Paksa bot melewati giliran jika bug"
            >
              Skip Bot
            </button>
          {/if}
        </div>
      {/if}
    </div>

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

    <!-- Action Log Toast -->
    <div class="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-[90%] md:w-auto flex justify-center">
      {#if gameStore.state.actionLog}
        {#key gameStore.state.actionLog.id}
          <div class="fixed top-24 left-1/2 -translate-x-1/2 z-100 pointer-events-none w-[95%] sm:w-max max-w-3xl" in:fly={{ y: 20, duration: 400 }} out:fade={{ duration: 300 }}>
            <div class="bg-brand-dark text-white px-6 py-4 rounded-2xl border-[3px] border-white shadow-[0_4px_15px_rgba(0,0,0,0.5)] flex items-center justify-center gap-4 w-full">
              <span class="text-2xl shrink-0">📢</span>
              <span class="font-bold text-base md:text-xl text-center leading-tight">{gameStore.state.actionLog.message}</span>
            </div>
          </div>
        {/key}
      {/if}
    </div>

    <!-- OPPONENTS AREA (Outside Table) -->
    <div class="flex flex-row justify-center gap-4 md:gap-8 mb-4 z-10 shrink-0 flex-wrap">
      <OpponentsList />
    </div>

    <!-- TABLE AREA: Center -->
    <div class="relative flex-1 min-h-[62.5px] md:min-h-31.25 bg-brand-offwhite border-chunky-lg rounded-3xl shadow-chunky-xl overflow-hidden" style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 30px 20px;">
      
      <InterruptionWindow />

      <!-- Center Table: Draw & Discard Piles -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
        <div class="flex flex-row gap-6 md:gap-12 justify-center items-center">
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div class="w-28 h-40 md:w-35 md:h-50 rounded-2xl relative flex flex-col justify-center items-center shadow-chunky-lg transition-all duration-200 border-chunky {gameStore.currentPlayer.id === gameStore.localPlayer.id ? 'bg-brand-red cursor-pointer pointer-events-auto hover:-translate-y-1 hover:shadow-chunky-xl active:translate-y-0.5 active:shadow-[4px_4px_0px_rgba(0,0,0,0.4)]' : 'bg-[#a32222] opacity-80 cursor-not-allowed pointer-events-auto'}" 
            onmouseenter={() => gameStore.currentPlayer.id === gameStore.localPlayer.id && audio.playHover()}
            onclick={() => { 
              if (gameStore.currentPlayer.id === gameStore.localPlayer.id) audio.playDraw(); 
              handleDraw(); 
            }} 
            title="Ambil Kartu (Akhiri Giliran)">
            <div class="absolute inset-0 z-1 bg-[#d13030] flex items-center justify-center text-center text-white font-extrabold text-sm md:text-lg tracking-wider p-2 md:p-4 border-[6px] md:border-8 border-[#a32222] box-border rounded-2xl" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.1) 20px); text-shadow: 2px 2px 0 #000;">
              <span class="leading-tight">EXPLODING<br/>KITTENS</span>
            </div>
            <span class="absolute -top-3 -right-3 md:-top-4 md:-right-4 bg-accent-yellow text-brand-dark w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-full font-extrabold text-base md:text-lg border-[3px] border-brand-dark z-10">{gameStore.state.deck.length}</span>
            <div class="absolute -bottom-7 md:-bottom-9 left-1/2 -translate-x-1/2 z-20 font-extrabold text-lg md:text-xl tracking-widest text-brand-dark bg-white py-1 px-3 md:px-4 border-[3px] border-brand-dark rounded-xl -rotate-2 whitespace-nowrap">DRAW</div>
          </div>
          <!-- Discard pile (Top card) -->
          <div class="w-28 h-40 md:w-35 md:h-50 relative pointer-events-none flex items-center justify-center">
            {#if gameStore.state.discardPile.length > 0}
              {@const topCard = gameStore.state.discardPile[gameStore.state.discardPile.length - 1]}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
              <img 
                src={getCardImage(topCard.type)} 
                class="absolute w-28 md:w-35 rounded-xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] pointer-events-auto cursor-pointer hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] transition-all" 
                alt={topCard.type}
                onclick={() => mobileDetailCardId = topCard.id}
              />
            {/if}
          </div>
        </div>
      </div>
    </div>

    <PlayerHand bind:selectedCards onlongpress={(id) => mobileDetailCardId = id} />

    <PlayerControls bind:selectedCards bind:selectedTargetId {handlePlayCards} />

  </div>

  <HistorySidebar />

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



  <!-- Drawn Card Popup Animation -->
  {#if drawnCardPopup}
    <div class="fixed inset-0 z-160 flex items-center justify-center pointer-events-none" transition:fade={{duration: 150}}>
      <div class="flex flex-col items-center" in:fly={{ y: 50, duration: 300, delay: 100 }} out:fly={{ y: -50, duration: 200 }}>
        <h2 class="text-4xl md:text-5xl font-extrabold text-white text-shadow-chunky uppercase mb-4 tracking-wider rotate-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">{drawnCardTitle}</h2>
        <img src={getCardImage(drawnCardPopup.type)} class="w-56 md:w-64 rounded-2xl border-[6px] border-white shadow-[0_0_30px_rgba(255,255,255,0.6)] drop-shadow-[0_10px_10px_rgba(0,0,0,0.6)]" alt={drawnCardPopup.type} />
      </div>
    </div>
  {/if}

  <!-- Your Turn Banner -->
  <YourTurnBanner show={showYourTurnBanner} />
</div>