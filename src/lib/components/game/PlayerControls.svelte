<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Card } from '$lib/types/game';

  let { 
    selectedCards = $bindable([]),
    selectedTargetId = $bindable('')
  } = $props<{
    selectedCards: string[];
    selectedTargetId: string;
  }>();

  let needsTarget = $derived(
    selectedCards.length > 0 && 
    (['Favor', 'TargetedAttack', 'Mark', 'CurseOfTheCatButt'].includes(gameStore.localPlayer.hand.find((c: Card) => c.id === selectedCards[0])?.type || '') || selectedCards.length === 2)
  );
</script>

<div class="flex flex-col items-center gap-4 mt-auto p-2 md:p-6 bg-transparent rounded-[20px] relative pointer-events-none">
  <div class="flex flex-col md:flex-row items-center justify-between w-full gap-3 pointer-events-auto px-4 md:px-6">
  


    <div class="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto justify-center">
      {#if selectedCards.length > 0 && !gameStore.localPlayer.isBot}
        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-100 flex items-center gap-4 bg-brand-light/95 p-3 px-6 rounded-full border-4 border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)] backdrop-blur-sm pointer-events-auto sm:w-max max-w-[95vw] animate-in slide-in-from-bottom-10 fade-in duration-200">
          
          <span class="font-extrabold text-brand-dark text-sm uppercase tracking-wide">
            {#if needsTarget && !selectedTargetId}
              🎯 Pilih target dengan mengetuk avatar musuh di atas!
            {:else}
              👉 Ketuk Tumpukan Buang untuk memainkan!
            {/if}
          </span>
          
          <button 
            class="w-8 h-8 bg-gray-200 text-brand-dark font-black text-sm border-2 border-brand-dark rounded-full cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center"
            onclick={() => { selectedCards = []; selectedTargetId = ''; }}
            title="Batal"
          >
            ✕
          </button>
        </div>
      {/if}
    </div>
  </div>
  
</div>
