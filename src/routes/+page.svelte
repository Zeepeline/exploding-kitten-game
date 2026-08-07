<script lang="ts">
  import GameBoard from '$lib/components/GameBoard.svelte';
  import Lobby from '$lib/components/Lobby.svelte';
  import MainMenu from '$lib/components/MainMenu.svelte';
  import GameOverScreen from '$lib/components/game/GameOverScreen.svelte';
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
  <GameOverScreen />
{/if}
