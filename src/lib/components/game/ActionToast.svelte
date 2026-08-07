<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import { fade, fly } from 'svelte/transition';
  import { untrack } from 'svelte';

  let currentAction = $state<{ id: string | number, message: string, timestamp: number } | null>(null);
  let timeoutId: ReturnType<typeof setTimeout>;

  $effect(() => {
    const log = gameStore.state.actionLog;
    if (log && (!currentAction || log.id !== currentAction.id)) {
      untrack(() => {
        currentAction = log;
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          currentAction = null;
        }, 5000);
      });
    }
  });
</script>

{#if currentAction}
  <div 
    class="fixed right-6 top-24 md:right-10 md:top-28 z-200 pointer-events-none"
    in:fly={{ x: 120, y: -20, duration: 500, delay: 100 }}
    out:fade={{ duration: 300 }}
  >
    <!-- Chunky Card Design -->
    <div class="bg-accent-yellow w-44 md:w-60 aspect-[2.5/3.5] rounded-2xl border-[5px] border-brand-dark shadow-[6px_6px_0px_#1C1C1C] flex flex-col items-center p-2.5 md:p-3.5 rotate-2">
      <!-- Inner card area -->
      <div class="bg-brand-offwhite w-full h-full rounded-xl flex flex-col items-center justify-between p-3 text-center border-[3px] border-brand-dark relative overflow-hidden">
        
        <!-- Header -->
        <span class="bg-brand-dark text-white font-extrabold text-[10px] md:text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          Aksi Terbaru
        </span>

        <!-- Message Body -->
        <div class="flex-1 flex items-center justify-center my-2">
          <p class="font-black text-brand-dark text-xs md:text-sm uppercase tracking-tight leading-snug wrap-break-word">
            {currentAction.message}
          </p>
        </div>

        <!-- Card Footer Icon -->
        <div class="w-7 h-7 rounded-full bg-brand-dark flex items-center justify-center text-accent-yellow font-black text-xs">
          ★
        </div>

      </div>
    </div>
  </div>
{/if}
