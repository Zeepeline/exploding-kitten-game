<script lang="ts">
  import GameBoard from '$lib/components/GameBoard.svelte';
  import Lobby from '$lib/components/Lobby.svelte';
  import MainMenu from '$lib/components/MainMenu.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { onMount } from 'svelte';
  
  onMount(() => {
    // Set initial history state if none exists
    if (!history.state) {
      history.replaceState({ status: 'menu' }, '');
    }

    const handlePopState = (e: PopStateEvent) => {
      const st = e.state?.status;
      if (st === 'playing' && gameStore.state.players.length < 2) {
        // Jangan biarkan kembali ke playing jika data pemain sudah kosong
        gameStore.state.status = 'menu';
      } else if (st) {
        gameStore.state.status = st;
      } else {
        gameStore.state.status = 'menu';
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  });
</script>

<svelte:head>
  <title>Exploding Kittens</title>
</svelte:head>

{#if gameStore.state.status === 'menu'}
  <MainMenu />
{:else if gameStore.state.status === 'lobby'}
  <Lobby />
{:else if gameStore.state.status === 'playing'}
  <GameBoard />
{:else if gameStore.state.status === 'finished'}
  <div class="flex flex-col items-center justify-center min-h-screen text-center bg-brand-offwhite p-6" style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 20px 20px;">
    <div class="bg-white border-chunky-lg rounded-3xl p-12 shadow-chunky-xl max-w-2xl w-full">
      <h1 class="text-6xl font-extrabold text-accent-red uppercase tracking-tight -rotate-2 mb-6 text-shadow-chunky-lg">Game Over!</h1>
      <h2 class="text-3xl font-bold text-brand-dark mb-10 bg-accent-yellow inline-block px-6 py-3 border-[3px] border-brand-dark rounded-xl rotate-1">Pemenangnya adalah: {gameStore.state.winner?.name} 🎉</h2>
      <button class="w-full sm:w-auto px-12 py-5 bg-accent-green text-white font-extrabold text-2xl uppercase border-chunky rounded-2xl shadow-chunky hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none transition-all" onclick={() => location.reload()}>Main Lagi</button>
    </div>
  </div>
{/if}
