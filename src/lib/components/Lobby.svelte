<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import Avatar from '$lib/components/ui/Avatar.svelte';
  import type { Player } from '$lib/types/game';
  
  let newPlayerName = $state('');
  
  let humanCount = $derived(gameStore.state.players.filter((p: Player) => !p.isBot).length);
  let isSolo = $derived(gameStore.state.gameMode === 'solo');
  let isOnline = $derived(gameStore.state.gameMode === 'online');
  // For online, local player can only add themselves once
  let hasJoinedOnline = $derived(isOnline && gameStore.state.players.some((p: Player) => p.id === gameStore.localPlayerId));
  let canAddHuman = $derived(gameStore.state.players.length < 5 && (!isSolo || humanCount === 0) && !hasJoinedOnline);

  $effect(() => {
    if (isSolo && gameStore.state.players.length === 0) {
      gameStore.addPlayer("Kamu", false);
      gameStore.addPlayer("Bot 1", true);
    }
  });

  function handleAddPlayer() {
    if (newPlayerName.trim()) {
      gameStore.addPlayer(newPlayerName.trim(), false);
      newPlayerName = '';
    }
  }

  function handleAddBot() {
    const botCount = gameStore.state.players.filter((p: Player) => p.isBot).length + 1;
    gameStore.addPlayer(`Bot ${botCount}`, true);
  }

  function handleStartGame() {
    try {
      gameStore.startGame();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function goBack() {
    gameStore.state.status = 'menu';
    gameStore.state.players = [];
  }
</script>

<div class="flex justify-center items-center min-h-screen p-8">
  <div class="max-w-200 w-full p-12 text-center relative bg-brand-offwhite border-chunky-lg rounded-3xl shadow-chunky-xl" style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 20px 20px;">
    
    <div class="mb-12 relative text-center">
      <button 
        class="absolute -top-4 -left-4 md:-left-8 bg-white border-[3px] border-brand-dark rounded-xl px-3 py-2 md:px-4 text-sm md:text-base font-bold text-brand-dark hover:bg-brand-offwhite hover:-translate-y-0.5 transition-all shadow-[2px_2px_0px_rgba(0,0,0,0.3)] z-10"
        onclick={goBack}
      >
        ← Kembali
      </button>
      <h1 class="text-4xl sm:text-5xl md:text-6xl font-black uppercase leading-none mb-4 tracking-tighter -rotate-2 inline-block"
          style="-webkit-text-stroke: 3px #1c1c1c; paint-order: stroke fill; filter: drop-shadow(4px 4px 0px rgba(0,0,0,1));">
        <span class="text-brand-red">EXPLODING</span><br/>
        <span class="text-white">KITTENS</span>
      </h1>
      <br />
      <p class="text-lg md:text-xl text-brand-dark font-semibold bg-white inline-block py-2 px-4 border-[3px] border-brand-dark rounded-xl rotate-2">
        {isSolo ? 'Mode Solo (Lawan Bot)' : (isOnline ? `Mode Online (Room: ${gameStore.roomId})` : 'Mode Hotseat')}
      </p>
    </div>

    <div class="bg-white border-chunky rounded-2xl p-6 mb-8 text-left shadow-chunky">
      <h2 class="text-2xl text-brand-dark mb-4 font-extrabold uppercase border-b-4 border-dashed border-brand-dark pb-2">Pemain ({gameStore.state.players.length}/5)</h2>
      
      <div class="flex flex-wrap gap-4">
        {#if gameStore.state.players.length === 0}
          <div class="text-brand-gray italic w-full text-center p-4 font-semibold">Belum ada pemain. Tambahkan minimal 2 pemain.</div>
        {:else}
          {#each gameStore.state.players as player (player.id)}
            <div class="flex items-center gap-3 bg-brand-red text-white py-2 px-4 rounded-xl border-[3px] border-brand-dark shadow-[3px_3px_0px_rgba(0,0,0,0.3)] hover:scale-105 transition-transform">
              <Avatar player={player} class="w-10 h-10 border-2" />
              <span class="font-bold text-lg">{player.name} {player.isBot ? '(Bot)' : ''}</span>
            </div>
          {/each}
        {/if}
      </div>
    </div>

    <div class="flex flex-col gap-6">
      <div class="flex flex-col sm:flex-row gap-4">
        {#if canAddHuman}
          <input 
            type="text" 
            bind:value={newPlayerName} 
            placeholder="Nama Pemain..." 
            class="flex-1 p-4 rounded-xl border-chunky bg-white text-brand-dark text-lg font-bold transition-all focus:outline-none focus:scale-[1.02] focus:shadow-chunky"
            onkeydown={(e) => e.key === 'Enter' && handleAddPlayer()}
          />
          <Button variant="green" fullWidth={false} disabled={!newPlayerName.trim()} onclick={handleAddPlayer}>
            + Tambah
          </Button>
        {/if}
        {#if !isOnline}
          <Button variant="white" fullWidth={false} class={canAddHuman ? '' : 'flex-1 bg-accent-yellow!'} disabled={gameStore.state.players.length >= 5} onclick={handleAddBot}>
            + Bot
          </Button>
        {/if}
      </div>

      <Button variant="red" size="lg" disabled={gameStore.state.players.length < 2} onclick={handleStartGame}>
        START GAME
      </Button>
    </div>
  </div>
</div>
