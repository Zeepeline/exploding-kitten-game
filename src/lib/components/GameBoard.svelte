<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Card, Player } from '$lib/types/game';
  import { audio } from '$lib/utils/audio';
  import { fade, fly } from 'svelte/transition';

  function getCardImage(type: string) {
    if (type === 'ExplodingKitten') return '/cards/exploding_kitten.jpg';
    if (type === 'Defuse') return '/cards/defuse.jpg';
    if (type === 'Attack') return '/cards/attack.jpg';
    if (type === 'Skip') return '/cards/skip.jpg';
    if (type === 'Favor') return '/cards/favor.jpg';
    if (type === 'Shuffle') return '/cards/shuffle.jpg';
    if (type === 'SeeTheFuture') return '/cards/see_the_future.jpg';
    if (type === 'Reverse') return '/cards/reverse_go_back_in_time_and_steal_a_pregnant_dinosaur.jpg';
    if (type === 'TargetedAttack') return '/cards/targeted_attack_2x_deploy_the_groin_kicking_panda_bear.jpg';
    if (type === 'PersonalAttack') return '/cards/personal_attack_finally_throw_up_all_the_crayons_you_ate_when_you_were_a_kid.jpg';
    if (type === 'SuperSkip') return '/cards/super_skip_hitch_a_ride_on_a_corgihorse.jpg';
    if (type === 'DrawFromTheBottom') return '/cards/draw_from_the_bottom_take_a_big_bite_of_your_coward_sandwich.jpg';
    if (type === 'SwapTopAndBottom') return '/cards/swap_top_and_bottom.jpg';
    // Semua Cat Cards menggunakan gambar Rainbow Ralphing Cat
    return '/cards/cat_card.jpg';
  }

  // Interaksi State
  let selectedCards = $state<string[]>([]);
  let selectedTargetId = $state<string>('');

  // Long press state
  let detailedCardInfo = $state<{id: string, type: string, name?: string, description?: string} | null>(null);
  let longPressTimer: ReturnType<typeof setTimeout> | null = null;
  let wasLongPressed = false;

  // Clear action log automatically after 3 seconds
  $effect(() => {
    if (gameStore.state.actionLog) {
      const timer = setTimeout(() => {
        gameStore.state.actionLog = null;
      }, 3000);
      return () => clearTimeout(timer);
    }
  });

  function handlePointerDown(card: { id: string, type: string }) {
    wasLongPressed = false;
    longPressTimer = setTimeout(() => {
      wasLongPressed = true;
      detailedCardInfo = card;
      audio.playHover();
    }, 500); // 500ms hold
  }

  function handlePointerCancel() {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }

  function handleCardClick(cardId: string) {
    if (wasLongPressed) {
      wasLongPressed = false;
      return;
    }
    toggleCardSelection(cardId);
  }

  let needsTarget = $derived(
    selectedCards.length > 0 && 
    (['Favor', 'TargetedAttack'].includes(gameStore.localPlayer.hand.find((c: Card) => c.id === selectedCards[0])?.type || '') || selectedCards.length === 2)
  );

  function toggleCardSelection(cardId: string) {
    if (selectedCards.includes(cardId)) {
      selectedCards = selectedCards.filter(id => id !== cardId); // Unselect
      return;
    }
    
    const newCard = gameStore.localPlayer.hand.find((c: Card) => c.id === cardId);
    if (!newCard) return;

    if (selectedCards.length === 0) {
      selectedCards = [cardId];
    } else if (selectedCards.length === 1) {
      // Jika tipe kartunya sama, izinkan select dua kartu (Pair)
      const firstCard = gameStore.localPlayer.hand.find((c: Card) => c.id === selectedCards[0]);
      if (firstCard && firstCard.type === newCard.type) {
        selectedCards = [...selectedCards, cardId];
      } else {
        // Jika tipenya beda, ganti ke kartu yang baru diklik
        selectedCards = [cardId];
      }
    } else {
      // Jika sudah terpilih 2 lalu klik yang lain, reset ke kartu baru
      selectedCards = [cardId];
    }
  }

  function handleDraw() {
    console.log("[handleDraw] Clicked!");
    console.log(`[handleDraw] localPlayer ID: ${gameStore.localPlayer?.id}, Name: ${gameStore.localPlayer?.name}`);
    console.log(`[handleDraw] currentPlayer ID: ${gameStore.currentPlayer?.id}, Name: ${gameStore.currentPlayer?.name}`);

    if (gameStore.localPlayer.isBot) {
      console.log("[handleDraw] Aborted: Local player is bot");
      return;
    }
    if (gameStore.currentPlayer.id !== gameStore.localPlayer.id) {
      console.log("[handleDraw] Aborted: Not your turn");
      alert(`Bukan giliranmu! Sekarang giliran ${gameStore.currentPlayer.name}.`);
      return;
    }
    
    // Default action: draw a card
    try {
      console.log("[handleDraw] Proceeding to gameStore.drawCard...");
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
      if (needsTarget && !selectedTargetId) {
        alert("Pilih target pemain terlebih dahulu!");
        return;
      }

      audio.playDraw();
      gameStore.playCards(gameStore.localPlayer.id, selectedCards, selectedTargetId);
      selectedCards = [];
      selectedTargetId = '';
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function dismissSeeTheFuture() {
    gameStore.resolvePendingAction();
  }

  // Avatar images for bots and player
  const botAvatars = [
    '/avatars/bot_1.png',
    '/avatars/bot_2.png',
    '/avatars/bot_3.png',
    '/avatars/bot_4.png',
  ];

  function getPlayerAvatar(player: Player): string {
    if (!player.isBot) return '/avatars/player.png';
    // Assign bot avatars based on their order among bots
    const botPlayers = gameStore.state.players.filter((p: Player) => p.isBot);
    const botIdx = botPlayers.findIndex((p: Player) => p.id === player.id);
    return botAvatars[botIdx % botAvatars.length];
  }

  // Compute opponent positions around the table
  let opponents = $derived(gameStore.state.players.filter((p: Player) => p.id !== gameStore.localPlayer.id));

  function getOpponentPosition(index: number, total: number): { top: string; left: string; transform: string } {
    // Opponents are arranged in a semi-circle (arc) across the top half of the table
    // We spread them evenly from -70deg to +70deg (with 0deg being straight up / top-center)
    if (total === 1) {
      return { top: '2%', left: '50%', transform: 'translateX(-50%)' };
    }
    if (total === 2) {
      const positions = [
        { top: '5%', left: '20%', transform: 'translateX(-50%)' },
        { top: '5%', left: '80%', transform: 'translateX(-50%)' },
      ];
      return positions[index];
    }
    if (total === 3) {
      const positions = [
        { top: '8%', left: '12%', transform: 'translateX(-50%)' },
        { top: '2%', left: '50%', transform: 'translateX(-50%)' },
        { top: '8%', left: '88%', transform: 'translateX(-50%)' },
      ];
      return positions[index];
    }
    // 4 opponents
    const positions = [
      { top: '12%', left: '8%', transform: 'translateX(-50%)' },
      { top: '2%', left: '33%', transform: 'translateX(-50%)' },
      { top: '2%', left: '67%', transform: 'translateX(-50%)' },
      { top: '12%', left: '92%', transform: 'translateX(-50%)' },
    ];
    return positions[index] || { top: '5%', left: '50%', transform: 'translateX(-50%)' };
  }
</script>

<div class="flex flex-col lg:flex-row h-screen w-full bg-transparent">
  <!-- Main Area -->
  <div class="flex flex-col h-full overflow-hidden pb-4 p-4 md:p-6 relative max-w-5xl mx-auto w-full">
  
  <!-- Defuse Modal -->
{#if gameStore.state.pendingAction?.type === 'Defuse'}
  <div class="fixed top-0 left-0 w-screen h-screen bg-black/90 flex flex-col items-center justify-center z-120 p-6">
    <div class="bg-brand-offwhite border-chunky-lg rounded-4xl p-6 md:p-10 text-center w-[95%] max-w-xl shadow-chunky-xl">
      <h1 class="text-4xl md:text-5xl font-extrabold text-accent-green uppercase tracking-tighter rotate-1 text-shadow-chunky mb-2">
        BOMB DEFUSED!
      </h1>
      <p class="text-lg md:text-xl font-bold text-brand-dark mb-8">Pilih posisi untuk mengembalikan Exploding Kitten ke dalam tumpukan:</p>
      
      <div class="flex flex-col gap-4 w-full">
        <button class="w-full p-4 bg-accent-blue text-white font-extrabold text-xl border-chunky rounded-2xl cursor-pointer shadow-[4px_4px_0px_var(--color-brand-dark)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] transition-all uppercase" onclick={() => gameStore.resolveDefuse(gameStore.state.deck.length)}>
          Paling Atas
        </button>
        <button class="w-full p-4 bg-accent-yellow text-brand-dark font-extrabold text-xl border-chunky rounded-2xl cursor-pointer shadow-[4px_4px_0px_var(--color-brand-dark)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] transition-all uppercase" onclick={() => gameStore.resolveDefuse(Math.floor(Math.random() * gameStore.state.deck.length))}>
          Acak (Tengah)
        </button>
        <button class="w-full p-4 bg-accent-red text-white font-extrabold text-xl border-chunky rounded-2xl cursor-pointer shadow-[4px_4px_0px_var(--color-brand-dark)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] transition-all uppercase" onclick={() => gameStore.resolveDefuse(0)}>
          Paling Bawah
        </button>
      </div>
    </div>
  </div>
{/if}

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
      <p class="text-sm md:text-xl font-bold text-brand-dark bg-accent-yellow py-1.5 px-3 md:py-2 md:px-6 rounded-xl border-[3px] border-brand-dark rotate-2 m-0 text-center">Menunggu {gameStore.currentPlayer.name}...</p>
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
        <div class="fixed top-24 left-1/2 -translate-x-1/2 z-100 pointer-events-none" in:fly={{ y: 20, duration: 400 }} out:fade={{ duration: 300 }}>
          <div class="bg-brand-dark text-white px-5 py-3 rounded-2xl border-[3px] border-white shadow-[0_4px_15px_rgba(0,0,0,0.5)] flex items-center gap-3">
            <span class="text-xl">📢</span>
            <span class="font-bold text-base md:text-lg">{gameStore.state.actionLog.message}</span>
          </div>
        </div>
      {/key}
    {/if}
  </div>

  <!-- TABLE AREA: Opponents surround the center -->
  <div class="relative flex-1 min-h-62.5 md:min-h-125 bg-brand-offwhite border-chunky-lg rounded-3xl shadow-chunky-xl overflow-hidden" style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 30px 20px;">
    
    <!-- Opponents positioned around the table -->
    {#each opponents as p, i (p.id)}
      {@const pos = getOpponentPosition(i, opponents.length)}
      {@const avatarSrc = getPlayerAvatar(p)}
      <div 
        class="absolute z-10 transition-all duration-500"
        style="top: {pos.top}; left: {pos.left}; transform: {pos.transform};"
      >
        <div class="flex flex-col items-center {p.isAlive ? '' : 'opacity-50 grayscale'}">
          <!-- Fanned card backs behind avatar -->
          {#if p.isAlive && p.hand.length > 0}
            <div class="relative w-24 h-10 md:w-32 md:h-14 -mb-2 md:-mb-3 z-0">
              {#each Array.from({length: Math.min(p.hand.length, 7)}, (__, idx) => idx) as cardIdx (cardIdx)}
                {@const totalCards = Math.min(p.hand.length, 7)}
                {@const fanAngle = totalCards === 1 ? 0 : -30 + (60 / (totalCards - 1)) * cardIdx}
                {@const fanX = totalCards === 1 ? 0 : -20 + (40 / (totalCards - 1)) * cardIdx}
                <div 
                  class="absolute left-1/2 bottom-0 w-5 h-8 md:w-7 md:h-10 bg-brand-red border-[1.5px] border-brand-dark rounded-sm shadow-[1px_1px_0px_rgba(0,0,0,0.4)]"
                  style="transform: translateX(-50%) translateX({fanX}px) rotate({fanAngle}deg); transform-origin: bottom center;"
                >
                  <div class="w-full h-full rounded-sm flex items-center justify-center" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 6px);">
                    <span class="text-[4px] md:text-[5px] text-white font-bold">EK</span>
                  </div>
                </div>
              {/each}
            </div>
          {/if}

          <!-- Avatar circle -->
          <div class="relative z-10 {gameStore.currentPlayer.id === p.id ? 'ring-[3px] md:ring-4 ring-accent-yellow ring-offset-2 ring-offset-transparent' : ''} rounded-full transition-all">
            <div class="w-14 h-14 md:w-18 md:h-18 rounded-full border-[3px] md:border-4 border-brand-dark shadow-[3px_3px_0px_rgba(0,0,0,0.5)] overflow-hidden bg-white">
              <img src={avatarSrc} alt={p.name} class="w-full h-full object-cover" />
            </div>
            {#if !p.isAlive}
              <div class="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <span class="text-2xl md:text-3xl">💀</span>
              </div>
            {/if}
            {#if p.isAlive}
              <div class="absolute -bottom-1 -right-1 md:-bottom-1.5 md:-right-1.5 bg-accent-yellow text-brand-dark w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full font-extrabold text-xs md:text-sm border-2 border-brand-dark z-20 shadow-[1px_1px_0px_rgba(0,0,0,0.3)]">
                {p.hand.length}
              </div>
            {/if}
          </div>

          <!-- Name badge -->
          <div class="mt-1 bg-white px-2.5 py-0.5 md:px-3 md:py-1 rounded-lg border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.3)] max-w-24 md:max-w-32 z-10">
            <span class="font-extrabold text-brand-dark text-[10px] md:text-xs text-center block truncate leading-tight">
              {p.name}
            </span>
          </div>
        </div>
      </div>
    {/each}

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
          <div class="absolute -bottom-7 md:-bottom-9 font-extrabold text-lg md:text-xl tracking-widest text-brand-dark bg-white py-1 px-3 md:px-4 border-[3px] border-brand-dark rounded-xl -rotate-2">DRAW</div>
        </div>
        <!-- Discard pile (Top card) -->
        <div class="w-28 h-40 md:w-35 md:h-50 relative pointer-events-none flex items-center justify-center">
          {#if gameStore.state.discardPile.length > 0}
            {@const topCard = gameStore.state.discardPile[gameStore.state.discardPile.length - 1]}
            <img src={getCardImage(topCard.type)} class="absolute w-28 md:w-35 rounded-xl border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)]" alt={topCard.type} />
          {/if}
        </div>
      </div>
    </div>
  </div>

  <!-- Player's Hand Cards -->
  <div class="relative w-full flex justify-center pointer-events-none h-37.5 -mb-4 md:-mb-8" style="perspective: 1000px;">
    {#each gameStore.localPlayer.hand as card, index (card.id)}
      {@const isSelected = selectedCards.includes(card.id)}
      {@const total = gameStore.localPlayer.hand.length}
      {@const offset = index - (total - 1) / 2}
      {@const rotation = offset * 4}
      {@const translateY = Math.abs(offset) * 2 + (isSelected ? -30 : 0)}
      
      <button 
        class="relative transition-all duration-300 pointer-events-auto hover:-translate-y-4 cursor-pointer outline-none"
        style="
          margin-top: 100px;
          z-index: {isSelected ? 100 : index};
          transform: rotate({rotation}deg) translateY({translateY}px);
          width: 130px;
          margin-left: {index === 0 ? '0' : '-60px'};
        "
        onpointerdown={() => handlePointerDown(card)}
        onpointerup={handlePointerCancel}
        onpointerleave={handlePointerCancel}
        onpointercancel={handlePointerCancel}
        onclick={() => handleCardClick(card.id)}
      >
        <div class="relative w-full">
          <img 
            src={getCardImage(card.type)} 
            class="w-full rounded-lg md:rounded-xl border-[3px] md:border-4 {isSelected ? 'border-accent-yellow shadow-[0_0_15px_rgba(252,211,77,0.8)]' : 'border-brand-dark shadow-[2px_2px_0px_var(--color-brand-dark)] md:shadow-[4px_4px_0px_var(--color-brand-dark)]'} pointer-events-none transition-colors" 
            alt={card.type} 
          />
          {#if !['Attack', 'Skip', 'Favor', 'Shuffle', 'SeeTheFuture', 'ExplodingKitten', 'Defuse', 'Reverse', 'TargetedAttack', 'PersonalAttack', 'SuperSkip', 'DrawFromTheBottom', 'SwapTopAndBottom'].includes(card.type)}
            <div class="absolute bottom-2 left-1 right-1 bg-white/90 border-2 border-brand-dark rounded-md px-1 py-0.5 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
              <span class="text-[10px] md:text-xs font-extrabold text-brand-dark leading-tight block text-center truncate">{card.name}</span>
            </div>
          {/if}
        </div>
      </button>
    {/each}
  </div>

  <!-- Player's Controls -->
  <div class="flex flex-col items-center gap-4 mt-auto p-2 md:p-6 bg-transparent rounded-[20px] relative pointer-events-none">
    <div class="flex flex-col md:flex-row items-center justify-between w-full gap-3 pointer-events-auto px-4 md:px-6">
    
      <!-- Player Avatar Badge -->
      <div class="flex items-center gap-3 shrink-0">
        <div class="w-10 h-10 md:w-12 md:h-12 rounded-full border-[3px] border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.4)] overflow-hidden bg-white shrink-0">
          <img src="/avatars/player.png" alt={gameStore.localPlayer.name} class="w-full h-full object-cover" />
        </div>
        <div class="bg-white px-3 py-1 rounded-lg border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.2)]">
          <span class="font-extrabold text-brand-dark text-sm md:text-base">{gameStore.localPlayer.name}</span>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto justify-center">
        {#if selectedCards.length > 0 && !gameStore.localPlayer.isBot}
          {#if needsTarget}
            <div class="flex flex-col sm:flex-row items-center gap-2 bg-brand-offwhite p-2 px-3 rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_rgba(0,0,0,0.2)] w-full sm:w-auto overflow-x-auto">
              <span class="font-bold text-brand-dark text-sm uppercase shrink-0">Target:</span>
              <div class="flex gap-2">
                {#each gameStore.state.players.filter((p: Player) => p.id !== gameStore.localPlayer.id && p.isAlive && p.hand.length > 0) as opponent (opponent.id)}
                  <button 
                    class="py-1.5 px-3 rounded-lg font-bold border-2 border-brand-dark transition-all shrink-0 {selectedTargetId === opponent.id ? 'bg-accent-yellow text-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.4)] -translate-y-0.5' : 'bg-white text-brand-gray hover:bg-gray-100 hover:-translate-y-0.5'}"
                    onclick={() => selectedTargetId = opponent.id}
                  >
                    {opponent.name}
                  </button>
                {/each}
              </div>
            </div>
          {/if}
          <button class="w-full sm:w-auto py-2.5 px-5 bg-accent-red text-white font-extrabold text-base md:text-lg border-chunky rounded-xl cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.3)] transition-all uppercase hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[6px_6px_0px_rgba(0,0,0,0.4)] active:translate-y-0.5 active:translate-x-0.5 active:shadow-[2px_2px_0px_rgba(0,0,0,0.4)] disabled:opacity-50 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none" onclick={handlePlayCards} disabled={needsTarget && !selectedTargetId}>Mainkan</button>
        {/if}
      </div>
    </div>
    
    <!-- Empty space where cards will be rendered by Pixi -->
    <div class="h-40 md:h-50 w-full pointer-events-none"></div>
  </div>
</div>

{#if gameStore.state.pendingAction}
  <div class="fixed top-0 left-0 w-screen h-screen bg-black/80 flex items-center justify-center z-100">
    <div class="bg-brand-offwhite border-chunky-lg rounded-3xl p-6 md:p-10 text-center w-[95%] max-w-150 shadow-[16px_16px_0px_rgba(0,0,0,0.6)] overflow-x-auto">
      {#if gameStore.state.pendingAction.type === 'SeeTheFuture'}
        <h2 class="text-3xl md:text-4xl font-extrabold text-accent-blue mb-2 uppercase -rotate-1 text-shadow-chunky">See The Future</h2>
        <p class="text-lg md:text-xl font-bold text-brand-dark mb-6">3 Kartu teratas di tumpukan:</p>
        <div class="flex justify-center gap-2 md:gap-4 mb-8">
          {#each gameStore.state.pendingAction.cards || [] as peekCard, i (peekCard.id)}
            <div class="flex flex-col items-center gap-2">
              <span class="font-extrabold text-brand-dark bg-white px-3 py-1 rounded-full border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.2)]">#{i+1}</span>
              <img src={getCardImage(peekCard.type)} class="w-24 md:w-32 rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_rgba(0,0,0,0.4)]" alt={peekCard.type} />
            </div>
          {/each}
        </div>
        <button class="w-full p-4 md:p-5 text-xl md:text-2xl tracking-wide bg-accent-red text-white font-extrabold border-chunky rounded-xl cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.3)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_rgba(0,0,0,0.4)] active:translate-y-1 active:shadow-none transition-all uppercase" onclick={dismissSeeTheFuture}>Tutup</button>
      {/if}
    </div>
  </div>
{/if}

  <!-- Desktop History Sidebar (visible on lg and up) -->
  <div class="hidden lg:flex w-80 bg-brand-offwhite border-l-[6px] border-brand-dark flex-col h-screen shadow-[-6px_0px_15px_rgba(0,0,0,0.1)] z-20 shrink-0">
    <div class="p-4 bg-accent-blue border-b-4 border-brand-dark">
      <h2 class="text-white font-extrabold text-2xl m-0 uppercase tracking-wide text-shadow-chunky text-center">Riwayat Aksi</h2>
    </div>
    <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
      {#if gameStore.state.actionHistory.length === 0}
        <p class="text-brand-gray font-bold text-center italic mt-10">Belum ada aksi yang terjadi.</p>
      {:else}
        {#each gameStore.state.actionHistory.slice().reverse() as log (log.id)}
          <div class="bg-white p-3 rounded-xl border-[3px] border-brand-dark shadow-[3px_3px_0px_var(--color-brand-dark)]">
            <p class="text-brand-dark font-bold text-sm m-0">{log.message}</p>
            <span class="text-xs text-brand-gray font-semibold mt-1 block">
              {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</div>

<!-- Detailed Card Modal -->
{#if detailedCardInfo}
  <button 
    class="fixed top-0 left-0 w-screen h-screen bg-black/90 flex flex-col items-center justify-center z-150 cursor-pointer outline-none border-none p-4"
    onclick={() => detailedCardInfo = null}
    aria-label="Close detail view"
  >
    <img 
      src={getCardImage(detailedCardInfo.type)} 
      class="w-[85%] max-w-sm rounded-2xl border-[6px] border-brand-dark shadow-[8px_8px_0px_rgba(0,0,0,0.8)] mb-4" 
      alt={detailedCardInfo.type} 
    />
    <div class="bg-brand-offwhite px-5 py-4 border-4 border-brand-dark rounded-xl shadow-[6px_6px_0px_rgba(0,0,0,1)] w-[85%] max-w-sm text-center flex flex-col gap-2 mb-6">
      <h3 class="font-extrabold text-brand-dark text-2xl uppercase m-0">{detailedCardInfo.name || detailedCardInfo.type}</h3>
      <p class="font-bold text-brand-gray text-base leading-tight m-0">{detailedCardInfo.description || 'Pilih kartu ini dan tekan Mainkan.'}</p>
    </div>
    <div class="bg-white px-6 py-2 border-[3px] border-brand-dark rounded-full shadow-[4px_4px_0px_rgba(0,0,0,0.5)] opacity-90">
      <span class="font-black text-brand-dark text-sm uppercase tracking-wider">Tap layar untuk menutup</span>
    </div>
  </button>
{/if}