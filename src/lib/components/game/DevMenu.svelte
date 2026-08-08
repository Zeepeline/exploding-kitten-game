<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { CardType } from '$lib/types/game';

  let { isOpen, onClose } = $props<{
    isOpen: boolean;
    onClose: () => void;
  }>();

  // All known card types
  const cardTypes = [
    "ExplodingKitten", "Defuse", "Attack", "TargetedAttack", "PersonalAttack",
    "Skip", "SuperSkip", "Favor", "Shuffle", "SeeTheFuture", "AlterTheFuture",
    "Reverse", "DrawFromTheBottom", "SwapTopAndBottom", "CatomicBomb",
    "GarbageCollection", "Nope", "ImplodingKitten", "StreakingKitten",
    "CurseOfTheCatButt", "Mark", "Clone", "ShareTheFuture", "DigDeeper",
    "Bury", "BarkingKitten", "Tacocat", "Cattermelon", "RainbowRalphingCat",
    "HairyPotatoCat", "FeralCat"
  ] as CardType[];

  let selectedCardType = $state(cardTypes[0]);

  function handleSpawn() {
    if (!gameStore.localPlayer.isAlive) {
      alert("Kamu sudah mati!");
      return;
    }
    gameStore.debugSpawnCard(gameStore.localPlayer.id, selectedCardType);
  }

  function handleForceTurn() {
    gameStore.debugForceTurn(gameStore.localPlayer.id);
  }

  function handleForceShuffle() {
    gameStore.logAction(`[DEV] Mengeksekusi Shuffle!`);
  }
</script>

{#if isOpen}
  <div class="fixed top-20 left-4 z-[9999] animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-none">
    <div 
      class="bg-black/90 border-2 border-green-500 rounded-lg w-72 shadow-[0_0_20px_rgba(34,197,94,0.3)] text-green-400 font-mono overflow-hidden pointer-events-auto"
    >
      <!-- Header -->
      <div class="bg-green-900/40 p-2.5 border-b border-green-500/50 flex justify-between items-center">
        <h2 class="text-sm font-bold uppercase tracking-wider m-0">🛠️ DEV MENU</h2>
        <button class="text-green-500 hover:text-green-300 font-bold px-2 py-1" onclick={onClose}>✕</button>
      </div>

      <!-- Content -->
      <div class="p-3 flex flex-col gap-3">
        
        <!-- Spawn Card -->
        <div class="bg-green-950/50 p-2 rounded border border-green-800">
          <h3 class="text-xs font-bold mb-2 uppercase opacity-80">1. Spawn Kartu</h3>
          <div class="flex flex-col gap-2">
            <select 
              bind:value={selectedCardType}
              class="w-full bg-black border border-green-500 text-green-400 p-1.5 text-xs focus:outline-none focus:border-green-300"
            >
              {#each cardTypes as type (type)}
                <option value={type}>{type}</option>
              {/each}
            </select>
            <button 
              class="w-full bg-green-600/20 hover:bg-green-600/40 border border-green-500 text-green-400 font-bold px-2 py-1.5 uppercase text-xs transition-colors"
              onclick={handleSpawn}
            >
              Spawn
            </button>
          </div>
        </div>

        <!-- Force Actions -->
        <div class="bg-green-950/50 p-2 rounded border border-green-800">
          <h3 class="text-xs font-bold mb-2 uppercase opacity-80">2. Aksi Paksa</h3>
          <div class="flex flex-col gap-2">
            <button 
              class="w-full bg-blue-900/30 hover:bg-blue-800/50 border border-blue-500 text-blue-400 font-bold px-2 py-1.5 text-left uppercase text-[10px] transition-colors"
              onclick={handleForceTurn}
            >
              > Ambil Alih Giliran
            </button>
            <button 
              class="w-full bg-purple-900/30 hover:bg-purple-800/50 border border-purple-500 text-purple-400 font-bold px-2 py-1.5 text-left uppercase text-[10px] transition-colors"
              onclick={handleForceShuffle}
            >
              > Picu Animasi Shuffle
            </button>
          </div>
        </div>

        <!-- State Info -->
        <div class="bg-green-950/50 p-2 rounded border border-green-800 text-[10px] opacity-80">
          <p>> Deck: <span class="text-white">{gameStore.state.deck.length}</span> | Buang: <span class="text-white">{gameStore.state.discardPile.length}</span></p>
          <p>> Aktif: <span class="text-white">{gameStore.currentPlayer?.name}</span></p>
          <p>> Status: <span class="text-white">{gameStore.state.status}</span></p>
        </div>

      </div>
    </div>
  </div>
{/if}
