<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';

  let { selectedCards = $bindable([]) } = $props<{
    selectedCards: string[];
  }>();
</script>

<div
  class="pointer-events-none relative mt-auto flex flex-col items-center gap-4 rounded-[20px] bg-transparent p-2 md:p-6"
>
  <div
    class="pointer-events-auto flex w-full flex-col items-center justify-between gap-3 px-4 md:flex-row md:px-6"
  >
    <div
      class="flex w-full flex-col items-center justify-center gap-3 sm:flex-row md:w-auto"
    >
      {#if selectedCards.length > 0 && !gameStore.localPlayer.isBot}
        <div
          class="bg-brand-light/95 border-brand-dark animate-in slide-in-from-bottom-10 fade-in pointer-events-auto absolute bottom-4 left-1/2 z-100 flex max-w-[95vw] -translate-x-1/2 items-center gap-4 rounded-full border-4 p-3 px-6 shadow-[4px_4px_0px_var(--color-brand-dark)] backdrop-blur-sm duration-200 sm:w-max"
        >
          <span
            class="text-brand-dark text-sm font-extrabold tracking-wide uppercase"
          >
            👉 Ketuk Tumpukan Buang di tengah meja untuk memainkan!
          </span>

          <button
            class="text-brand-dark border-brand-dark flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 bg-gray-200 text-sm font-black shadow-[2px_2px_0px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-none"
            onclick={() => {
              selectedCards = [];
            }}
            title="Batal"
          >
            ✕
          </button>
        </div>
      {/if}
    </div>
  </div>
</div>
