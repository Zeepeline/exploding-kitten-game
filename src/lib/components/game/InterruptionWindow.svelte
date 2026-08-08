<script lang="ts">
  import Button from '$lib/components/ui/Button.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { onDestroy } from 'svelte';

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

  
  let playedCardId = $derived(gameStore.state.interruptionPending?.cardIds[0]);
  let playedCard = $derived(playedCardId ? gameStore.state.discardPile.find(c => c.id === playedCardId) : null);
  let playedCardName = $derived(playedCard?.name || playedCard?.type || 'KARTU');
</script>

{#if gameStore.state.interruptionPending}
  <div class="absolute top-full mt-8 md:top-1/2 md:-translate-y-1/2 md:right-full md:mr-8 lg:mr-12 md:mt-0 w-full min-w-50 md:w-60 max-w-xs z-100 pointer-events-none flex flex-col justify-center items-center">
    <div class="bg-brand-offwhite w-full rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] p-2 md:p-3 text-center transform transition-all duration-300 relative overflow-hidden pointer-events-auto">
      
      <!-- Progress Bar Background -->
      <div class="absolute inset-0 bg-gray-200 opacity-20 pointer-events-none"></div>
      <div class="absolute bottom-0 left-0 h-1.5 {isNoped ? 'bg-accent-red' : 'bg-[#4ade80]'} transition-all duration-100" style="width: {progress}%"></div>

      <div class="relative z-10 flex flex-col items-center">
        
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
          <div class="text-center mt-1 mb-2">
            <span class="inline-block font-black text-xs md:text-sm mt-1 text-brand-dark bg-accent-yellow px-2 py-0.5 rounded-full border-[3px] border-brand-dark -rotate-2">Kartu {playedCardName} dikeluarkan ada yang mau nope?</span>
          </div>
        {/if}

        <Button 
          variant="red"
          size="sm"
          class="mt-2"
          disabled={!hasNope}
          onclick={throwNope}
        >
          {isNoped ? 'YUP! (NOPE)' : 'NOPE!'}
        </Button>
      </div>
    </div>
  </div>
{/if}
