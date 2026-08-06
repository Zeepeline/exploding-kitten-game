<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player, Card } from '$lib/types/game';

  let { 
    selectedCards = $bindable([]),
    selectedTargetId = $bindable(''),
    handlePlayCards
  } = $props<{
    selectedCards: string[];
    selectedTargetId: string;
    handlePlayCards: () => void;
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
        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col md:flex-row items-center gap-3 bg-brand-light/95 p-4 rounded-3xl border-4 border-brand-dark shadow-[6px_6px_0px_var(--color-brand-dark)] backdrop-blur-sm pointer-events-auto w-[90%] max-w-2xl animate-in slide-in-from-bottom-10 fade-in duration-200">
          
          {#if needsTarget}
            <div class="flex items-center gap-3 bg-white p-2 px-4 rounded-xl border-[3px] border-brand-dark w-full md:w-auto overflow-x-auto">
              <span class="font-black text-brand-dark text-sm uppercase shrink-0">Target:</span>
              <div class="flex gap-2">
                {#each gameStore.state.players.filter((p: Player) => p.id !== gameStore.localPlayer.id && p.isAlive && p.hand.length > 0) as opponent (opponent.id)}
                  <button 
                    class="py-1.5 px-3 rounded-lg font-bold border-2 border-brand-dark transition-all shrink-0 {selectedTargetId === opponent.id ? 'bg-accent-blue text-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] -translate-y-0.5' : 'bg-gray-100 text-brand-gray hover:bg-gray-200'}"
                    onclick={() => selectedTargetId = opponent.id}
                  >
                    {opponent.name}
                  </button>
                {/each}
              </div>
            </div>
          {/if}
          
          <div class="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0 ml-auto">
            <button 
              class="flex-1 md:flex-none py-3 px-6 bg-accent-red text-white font-black text-lg border-[3px] border-brand-dark rounded-xl cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.4)] transition-all uppercase hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none" 
              onclick={handlePlayCards} 
              disabled={needsTarget && !selectedTargetId}
            >
              Mainkan
            </button>
            <button 
              class="py-3 px-4 bg-gray-200 text-brand-dark font-black text-lg border-[3px] border-brand-dark rounded-xl cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none transition-all uppercase"
              onclick={() => { selectedCards = []; selectedTargetId = ''; }}
              title="Batal"
            >
              ✕
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
  
  <!-- Empty space where cards will be rendered -->
  <div class="h-40 md:h-50 w-full pointer-events-none"></div>
</div>
