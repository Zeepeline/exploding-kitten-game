<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import AnimatedCat from '../AnimatedCat.svelte';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import type { Player } from '$lib/types/game';

  // Computed Rankings
  const winner = gameStore.state.winner;
  const deadIds = gameStore.state.deadPlayerIds || [];
  
  let ranking = $derived.by(() => {
    const list: (Player & { rank: number })[] = [];
    if (winner) {
      list.push({ ...winner, rank: 1 });
    }
    
    // Add dead players in reverse order (last to die = 2nd place)
    let currentRank = 2;
    for (let i = deadIds.length - 1; i >= 0; i--) {
      const p = gameStore.state.players.find(x => x.id === deadIds[i]);
      if (p && !list.find(l => l.id === p.id)) {
        list.push({ ...p, rank: currentRank });
        currentRank++;
      }
    }

    // Fallback if some players are neither winner nor dead (e.g. forced skip all)
    gameStore.state.players.forEach(p => {
      if (!list.find(l => l.id === p.id)) {
        list.push({ ...p, rank: currentRank });
        currentRank++;
      }
    });

    return list;
  });

  // Arrange podiums visually: [4th] [2nd] [1st] [3rd] [5th]
  let arrangedPodiums = $derived.by(() => {
    let arr: typeof ranking = [];
    if (ranking.length > 0) arr.push(ranking[0]); // 1st
    if (ranking.length > 1) arr.unshift(ranking[1]); // 2nd to left
    if (ranking.length > 2) arr.push(ranking[2]); // 3rd to right
    if (ranking.length > 3) arr.unshift(ranking[3]); // 4th to left
    if (ranking.length > 4) arr.push(ranking[4]); // 5th to right
    return arr;
  });

  function getPodiumColor(rank: number) {
    switch (rank) {
      case 1: return 'bg-[#ffd43e]'; // Gold
      case 2: return 'bg-[#d1d5db]'; // Silver
      case 3: return 'bg-[#cd7f32]'; // Bronze
      case 4: return 'bg-[#d97706]'; // Dark orange
      default: return 'bg-[#b45309]'; // Brown
    }
  }

  function getPodiumHeight(rank: number) {
    switch (rank) {
      case 1: return 'h-64 md:h-80';
      case 2: return 'h-48 md:h-56';
      case 3: return 'h-40 md:h-48';
      case 4: return 'h-32 md:h-40';
      default: return 'h-24 md:h-32';
    }
  }

  function getRankText(rank: number) {
    if (rank === 1) return '1ST';
    if (rank === 2) return '2ND';
    if (rank === 3) return '3RD';
    return `${rank}TH`;
  }
</script>

<style>
  @keyframes scroll-flames-fast {
    from { background-position: 0 0; }
    to { background-position: 1440px 0; }
  }
  @keyframes scroll-flames-slow {
    from { background-position: 0 0; }
    to { background-position: -1440px 0; }
  }
  @keyframes float-character {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
    100% { transform: translateY(0px); }
  }
  .animate-flame-fast {
    animation: scroll-flames-fast 20s linear infinite;
  }
  .animate-flame-slow {
    animation: scroll-flames-slow 30s linear infinite;
  }
  .animate-float {
    animation: float-character 3s ease-in-out infinite;
  }
</style>

<div class="relative w-screen h-screen overflow-hidden flex flex-col items-center justify-end" style="background-color: #8a1717; background-image: radial-gradient(circle at top, #b92a2a 0%, #680d0d 100%);">
  
  <!-- "WINNER" TITLE -->
  <div class="absolute top-8 md:top-16 left-1/2 -translate-x-1/2 z-30" in:fly={{ y: -50, duration: 800, easing: cubicOut, delay: 200 }}>
    <h1 
      class="text-[4rem] md:text-[8rem] font-black uppercase tracking-tighter"
      style="color: white; -webkit-text-stroke: 4px #1c1c1c; filter: drop-shadow(0px 8px 10px rgba(0,0,0,0.5));"
    >
      WINNER
    </h1>
  </div>

  <!-- Flame Background Layer -->
  <div class="absolute bottom-0 left-0 w-full h-1/3 z-10 opacity-80 animate-flame-slow" style="background-repeat: repeat-x; background-size: auto 100%; background-image: url('data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1440 320\'><path fill=\'%23ff9900\' fill-opacity=\'1\' d=\'M0,256L48,229.3C96,203,192,149,288,144C384,139,480,181,576,197.3C672,213,768,203,864,170.7C960,139,1056,85,1152,90.7C1248,96,1344,160,1392,192L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z\'></path></svg>');"></div>
  <div class="absolute bottom-0 left-0 w-full h-1/4 z-10 opacity-90 animate-flame-fast" style="background-repeat: repeat-x; background-size: auto 100%; background-image: url('data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1440 320\'><path fill=\'%23ff3300\' fill-opacity=\'1\' d=\'M0,192L60,170.7C120,149,240,107,360,106.7C480,107,600,149,720,176C840,203,960,213,1080,192C1200,171,1320,117,1380,90.7L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z\'></path></svg>');"></div>

  <!-- Podiums Container -->
  <div class="relative z-20 flex items-end justify-center gap-2 md:gap-6 mb-8 px-4 w-full max-w-6xl">
    {#each arrangedPodiums as player, index (player.id)}
      <div 
        class="flex flex-col items-center flex-1 max-w-50" 
        in:fly={{ y: 200, duration: 600, delay: 500 + (Math.abs(2 - index) * 150), easing: cubicOut }}
      >
        
        <!-- Character Avatar -->
        <div class="relative flex justify-center items-end -mb-2.5 w-full z-10 animate-float" style="animation-delay: {index * 0.2}s;">
          {#if player.rank === 1}
            <!-- 1st Place: Use Animated Cat or a happy avatar -->
            <div class="w-32 md:w-56 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
              <AnimatedCat />
            </div>
            {#if player.id === gameStore.localPlayer?.id}
              <div class="absolute -right-4 top-0 bg-white border-2 border-brand-dark px-2 py-1 rounded-full text-xs font-black shadow-[2px_2px_0_var(--color-brand-dark)] rotate-12">
                YOU ➔
              </div>
            {/if}
          {:else}
            <!-- Losers: Dead skull box -->
            <div class="w-20 md:w-32 aspect-square bg-black border-4 border-brand-dark rounded-xl flex items-center justify-center relative drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]">
              <!-- Skull face -->
              <div class="text-white font-black text-3xl md:text-5xl">x_x</div>
            </div>
            {#if player.id === gameStore.localPlayer?.id}
              <div class="absolute -right-2 -top-4 bg-white border-2 border-brand-dark px-2 py-1 rounded-full text-xs font-black shadow-[2px_2px_0_var(--color-brand-dark)] rotate-12">
                YOU ➔
              </div>
            {/if}
          {/if}
        </div>

        <!-- Name Tag -->
        <div class="bg-white border-4 border-brand-dark px-2 md:px-4 py-1 w-[120%] z-20 shadow-[0_4px_0_var(--color-brand-dark)] flex justify-center items-center -rotate-1 -mb-1">
          <span class="font-black text-brand-dark uppercase text-[10px] md:text-sm truncate w-full text-center tracking-wider">{player.name}</span>
        </div>

        <!-- Podium Base -->
        <!-- Banner shape: normal rectangle, but bottom is jagged/cut like a ribbon -->
        <div 
          class="{getPodiumColor(player.rank)} w-full {getPodiumHeight(player.rank)} relative flex justify-center pt-6 shadow-[inset_0_-10px_20px_rgba(0,0,0,0.2),0_10px_10px_rgba(0,0,0,0.5)] border-x-4 border-t-4 border-brand-dark"
          style="clip-path: polygon(0 0, 100% 0, 100% 90%, 50% 100%, 0 90%);"
        >
          <!-- Rank Number -->
          <span 
            class="font-black text-white text-3xl md:text-6xl drop-shadow-[2px_2px_0_#1c1c1c] {player.rank === 1 ? 'md:text-[5rem] mt-2' : ''}"
            style="-webkit-text-stroke: 2px #1c1c1c;"
          >
            {getRankText(player.rank)}
          </span>
        </div>

      </div>
    {/each}
  </div>

  <!-- Main Lagi Button -->
  <div class="absolute bottom-8 right-8 z-30" in:fade={{ delay: 1500, duration: 500 }}>
    <button 
      class="px-8 md:px-12 py-4 bg-accent-green text-white font-extrabold text-xl md:text-3xl uppercase border-chunky rounded-2xl shadow-chunky hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none transition-all rotate-2" 
      onclick={() => location.reload()}
    >
      Main Lagi
    </button>
  </div>

</div>
