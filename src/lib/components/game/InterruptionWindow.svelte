<script lang="ts">
  import { onDestroy } from 'svelte';
  import { gameStore } from '$lib/stores/game.svelte';

  let progress = $state(100);
  let animationFrame: number;
  let hasNope = $derived(gameStore.localPlayer.hand.some(c => c.type === 'Nope'));

  function updateProgress() {
    if (!gameStore.state.interruptionPending) return;
    
    const now = Date.now();
    const timeoutAt = gameStore.state.interruptionPending.timeoutAt;
    const remaining = Math.max(0, timeoutAt - now);
    
    // 5000 is the full duration
    progress = (remaining / 5000) * 100;
    
    if (remaining > 0) {
      animationFrame = requestAnimationFrame(updateProgress);
    }
  }

  $effect(() => {
    if (gameStore.state.interruptionPending) {
      updateProgress();
    }
  });

  onDestroy(() => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
  });

  function throwNope() {
    const nopeCard = gameStore.localPlayer.hand.find(c => c.type === 'Nope');
    if (nopeCard) {
      gameStore.playCards(gameStore.localPlayer.id, [nopeCard.id]);
    }
  }

  let isNoped = $derived(gameStore.state.interruptionPending ? gameStore.state.interruptionPending.nopeCount % 2 !== 0 : false);
  let nopeCount = $derived(gameStore.state.interruptionPending?.nopeCount || 0);
  let originalPlayer = $derived(gameStore.state.interruptionPending ? gameStore.state.players.find(p => p.id === gameStore.state.interruptionPending!.playerId) : null);
</script>

{#if gameStore.state.interruptionPending}
  <div class="absolute top-4 right-4 md:top-6 md:right-6 w-[85%] max-w-[220px] md:w-56 z-[100] pointer-events-none flex flex-col justify-start">
    <div class="bg-brand-offwhite w-full rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] p-2 md:p-3 text-center transform transition-all duration-300 relative overflow-hidden pointer-events-auto">
      
      <!-- Progress Bar Background -->
      <div class="absolute inset-0 bg-gray-200 opacity-20 pointer-events-none"></div>
      <div class="absolute bottom-0 left-0 h-1.5 {isNoped ? 'bg-accent-red' : 'bg-[#4ade80]'} transition-all duration-100" style="width: {progress}%"></div>

      <div class="relative z-10 flex flex-col items-center">
        <h2 class="text-sm md:text-base font-extrabold text-brand-dark uppercase tracking-wider mb-1">Interupsi</h2>
        
        {#if isNoped}
          <div class="bg-accent-red text-white font-black text-base md:text-lg p-1 px-2 rounded-md border-2 border-brand-dark rotate-[-5deg] shadow-[2px_2px_0px_rgba(0,0,0,0.5)] my-1 animate-bounce">
            NOPED!
          </div>
          <p class="font-bold text-xs text-brand-dark leading-tight">Aksi dibatalkan!</p>
        {:else if nopeCount > 0}
           <div class="bg-accent-blue text-white font-black text-base md:text-lg p-1 px-2 rounded-md border-2 border-brand-dark rotate-[5deg] shadow-[2px_2px_0px_rgba(0,0,0,0.5)] my-1 animate-bounce">
            YUP'D!
          </div>
          <p class="font-bold text-xs text-brand-dark leading-tight">Aksi berlanjut!</p>
        {:else}
          <p class="font-bold text-xs md:text-sm text-brand-dark mt-0.5 mb-1.5 leading-tight">
            <span class="text-accent-blue block truncate max-w-full">{originalPlayer?.name}</span> pending.
          </p>
        {/if}

        <button 
          class="w-full py-1.5 mt-1.5 text-sm md:text-base font-black rounded-md border-2 border-brand-dark transition-all transform {hasNope ? 'bg-accent-red text-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none cursor-pointer' : 'bg-gray-300 text-gray-500 opacity-50 cursor-not-allowed'}"
          disabled={!hasNope}
          onclick={throwNope}
        >
          {isNoped ? 'YUP! (NOPE)' : 'NOPE!'}
        </button>
      </div>
    </div>
  </div>
{/if}
