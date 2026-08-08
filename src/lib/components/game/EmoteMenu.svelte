<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  
  const emotes = [
    "HAHAHA!",
    "AMPUN BANG!",
    "TIDAAAK!",
    "RASAKAN INI!",
    "MANTAP!",
    "UPS!",
    "SORRY YA!",
    "KARTU BUSUK!",
    "GA TAKUT!",
    "MINTA DONG!",
    "AWAS AJA!",
    "HMM...",
    "EZ!",
    "PANIK GA?",
    "TOLONG!",
    "NANGIS NIH!",
    "HOKI DOANG!",
    "BYE!",
    "GGWP!",
    "SABAR DULU!"
  ];

  let isOpen = $state(false);

  function handleEmote(text: string) {
    gameStore.sendEmote(gameStore.localPlayer.id, text);
    isOpen = false;
  }
</script>

<div class="relative">
  <!-- Local Player Bubble -->
  {#if gameStore.localPlayer?.activeEmote}
    <div class="absolute bottom-full mb-4 left-0 z-50 animate-in fade-in zoom-in slide-in-from-bottom-2 duration-300 pointer-events-none origin-bottom-left">
      <div class="bg-white border-[3px] border-brand-dark px-3 py-2 md:px-4 md:py-2.5 rounded-2xl rounded-bl-sm shadow-[3px_3px_0px_var(--color-brand-dark)]">
        <span class="font-black text-brand-dark text-sm md:text-base whitespace-nowrap">{gameStore.localPlayer.activeEmote.text}</span>
      </div>
    </div>
  {/if}

  <!-- Emote List Popover -->
  {#if isOpen}
    <div class="absolute bottom-full mb-4 left-0 grid grid-cols-2 gap-2 z-40 bg-brand-offwhite border-[3px] border-brand-dark p-3 rounded-2xl shadow-[4px_4px_0px_var(--color-brand-dark)] animate-in slide-in-from-bottom-2 fade-in duration-200 max-h-[50vh] overflow-y-auto w-max">
      {#each emotes as emote (emote)}
        <button 
          class="text-left font-black text-brand-dark text-[10px] md:text-xs hover:bg-accent-yellow px-2 py-1.5 rounded-xl transition-colors border-2 border-transparent hover:border-brand-dark whitespace-nowrap active:scale-95"
          onclick={() => handleEmote(emote)}
        >
          {emote}
        </button>
      {/each}
    </div>
  {/if}

  <!-- Trigger Button -->
  <button 
    class="w-12 h-12 md:w-14 md:h-14 bg-white text-brand-dark font-black border-[3px] border-brand-dark rounded-full shadow-[3px_3px_0px_var(--color-brand-dark)] text-xl md:text-2xl hover:-translate-y-1 hover:bg-brand-offwhite active:translate-y-0 active:shadow-none transition-all flex items-center justify-center cursor-pointer"
    onclick={() => isOpen = !isOpen}
    title="Quickchat"
  >
    💬
  </button>
</div>
