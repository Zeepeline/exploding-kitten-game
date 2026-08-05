<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';

  function selectMode(mode: 'solo' | 'hotseat' | 'online') {
    audio.startBGM();
    if (mode === 'online') {
      const room = prompt("Masukkan Room ID (Kosongkan untuk buat baru):");
      if (room !== null) {
        gameStore.setGameMode(mode, room.trim() || undefined);
      }
    } else {
      gameStore.setGameMode(mode);
    }
  }
</script>

<div class="flex flex-col items-center justify-center min-h-screen text-center p-6 relative overflow-hidden" style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 30px 30px;">
  <div class="bg-white border-chunky-lg rounded-4xl p-10 md:p-16 shadow-chunky-xl max-w-3xl w-full relative z-10">
    <div class="mb-12 relative">
      <div class="absolute -inset-4 bg-accent-yellow rounded-[3rem] -rotate-2 border-chunky-lg -z-10"></div>
      <h1 class="text-5xl sm:text-6xl md:text-8xl font-extrabold text-accent-red uppercase tracking-tighter rotate-2 text-shadow-chunky-lg m-0 leading-none">
        Exploding
        <br/>
        <span class="text-brand-dark text-[1.2em]">Kittens</span>
      </h1>
    </div>

    <p class="text-xl md:text-2xl font-bold text-brand-gray mb-12">Pilih mode permainan Anda:</p>

    <div class="flex flex-col gap-6 w-full max-w-md mx-auto">
      <button 
        class="group relative w-full p-5 bg-accent-green text-white border-chunky rounded-2xl shadow-chunky transition-all hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none"
        onclick={() => selectMode('solo')}
      >
        <span class="block text-2xl font-extrabold uppercase tracking-wide">Single Player</span>
        <span class="block text-sm font-bold opacity-90 mt-1">Lawan Bot AI</span>
      </button>

      <button 
        class="group relative w-full p-5 bg-accent-blue text-white border-chunky rounded-2xl shadow-chunky transition-all hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none"
        onclick={() => selectMode('hotseat')}
      >
        <span class="block text-2xl font-extrabold uppercase tracking-wide">Hotseat</span>
        <span class="block text-sm font-bold opacity-90 mt-1">Main Bareng 1 Layar</span>
      </button>

      <button 
        class="group relative w-full p-5 bg-accent-blue text-white border-chunky rounded-2xl shadow-chunky transition-all hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none"
        onclick={() => selectMode('online')}
      >
        <span class="block text-2xl font-extrabold uppercase tracking-wide">Online</span>
        <span class="block text-sm font-bold opacity-90 mt-1">Main Jarak Jauh (PartyKit)</span>
      </button>
    </div>
  </div>
</div>
