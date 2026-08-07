<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';
  import confetti from 'canvas-confetti';
  import { onMount } from 'svelte';
  import { elasticOut } from 'svelte/easing';
  import { fade, fly } from 'svelte/transition';
  import AnimatedCat from '../AnimatedCat.svelte';

  onMount(() => {
    // Fireworks effect!
    const duration = 15 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: ReturnType<typeof setInterval> = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
    
    return () => clearInterval(interval);
  });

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
      case 1: return 'h-[35vh] md:h-[45vh]';
      case 2: return 'h-[28vh] md:h-[35vh]';
      case 3: return 'h-[23vh] md:h-[28vh]';
      case 4: return 'h-[18vh] md:h-[22vh]';
      default: return 'h-[15vh] md:h-[18vh]';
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
  @keyframes spin-slow {
    0% { transform: translate(-50%, -50%) rotate(0deg); }
    100% { transform: translate(-50%, -50%) rotate(360deg); }
  }
  .bg-sunburst {
    background: repeating-conic-gradient(
      from 0deg,
      #fef08a 0deg 15deg,
      #fde047 15deg 30deg
    );
    width: 300vmax;
    height: 300vmax;
    position: absolute;
    top: 30%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation: spin-slow 60s linear infinite;
    z-index: 0;
  }
  .bg-halftone {
    background-image: radial-gradient(#d97706 1px, transparent 1px);
    background-size: 20px 20px;
    opacity: 0.15;
    z-index: 1;
  }
</style>

<div class="relative w-screen h-screen overflow-hidden flex flex-col items-center justify-end bg-white">
  
  <!-- OOB Sunburst & Pop-art Halftone Background -->
  <div class="bg-sunburst"></div>
  <div class="absolute inset-0 bg-halftone"></div>
  <div class="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 opacity-70"></div>
  
  <!-- "WINNER" TITLE -->
  <div class="absolute top-8 md:top-16 left-1/2 -translate-x-1/2 z-30" in:fly={{ y: -80, duration: 1000, easing: elasticOut, delay: 200 }}>
    <h1 
      class="text-[4rem] md:text-[8rem] font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-brand-red to-accent-red"
      style="-webkit-text-stroke: 3px #1c1c1c; filter: drop-shadow(6px 6px 0px #1c1c1c);"
    >
      WINNER
    </h1>
  </div>

  <!-- Flame Background Layer Removed -->
  <!-- Podiums Container -->
  <div class="relative z-20 flex items-end justify-center gap-1.5 md:gap-6 mb-24 md:mb-8 px-2 md:px-4 w-full max-w-6xl">
    {#each arrangedPodiums as player, index (player.id)}
      <div 
        class="flex flex-col items-center flex-1 max-w-48 md:max-w-56" 
        in:fly={{ y: 300, duration: 1000, delay: 300 + (Math.abs(2 - index) * 200), easing: elasticOut }}
      >
        
        <!-- Character Avatar -->
        <div class="relative flex justify-center items-end -mb-2.5 w-full z-10 animate-float" style="animation-delay: {index * 0.2}s;">
          {#if player.rank === 1}
            <!-- 1st Place: Use Animated Cat or a happy avatar -->
            <div class="w-[35vw] max-w-48 md:max-w-56 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
              <AnimatedCat />
            </div>
            {#if player.id === gameStore.localPlayer?.id}
              <div class="absolute -right-2 md:-right-4 top-0 bg-white border-2 border-brand-dark px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-black shadow-[2px_2px_0_var(--color-brand-dark)] rotate-12">
                YOU ➔
              </div>
            {/if}
          {:else}
            <!-- Losers: Dead skull box -->
            <div class="w-[15vw] max-w-24 md:max-w-32 aspect-square bg-black border-2 md:border-4 border-brand-dark rounded-xl flex items-center justify-center relative drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]">
              <!-- Skull face -->
              <div class="text-white font-black text-xl md:text-5xl">x_x</div>
            </div>
            {#if player.id === gameStore.localPlayer?.id}
              <div class="absolute -right-2 -top-4 bg-white border-2 border-brand-dark px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-black shadow-[2px_2px_0_var(--color-brand-dark)] rotate-12">
                YOU ➔
              </div>
            {/if}
          {/if}
        </div>

        <!-- Name Tag -->
        <div class="bg-white border-2 md:border-4 border-brand-dark px-1 md:px-4 py-1 w-[130%] md:w-[120%] z-20 shadow-[0_2px_0_var(--color-brand-dark)] md:shadow-[0_4px_0_var(--color-brand-dark)] flex justify-center items-center -rotate-1 -mb-1">
          <span class="font-black text-brand-dark uppercase text-[9px] md:text-sm truncate w-full text-center tracking-tight md:tracking-wider">{player.name}</span>
        </div>

        <!-- Podium Base -->
        <!-- Modern flat clean podium -->
        <div 
          class="{getPodiumColor(player.rank)} w-full {getPodiumHeight(player.rank)} relative flex justify-center pt-3 md:pt-6 shadow-[0_10px_20px_rgba(0,0,0,0.15)] border-x-2 border-t-2 border-brand-dark/20 rounded-t-3xl"
        >
          <!-- Rank Number -->
          <span 
            class="font-black text-white text-xl md:text-6xl drop-shadow-[1px_1px_0_#1c1c1c] md:drop-shadow-[2px_2px_0_#1c1c1c] {player.rank === 1 ? 'text-3xl md:text-[5rem] mt-1 md:mt-2' : ''}"
            style="-webkit-text-stroke: 1px #1c1c1c;"
          >
            {getRankText(player.rank)}
          </span>
        </div>

      </div>
    {/each}
  </div>

  <!-- Main Lagi Button -->
  <div class="absolute bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:bottom-8 md:right-8 z-30 w-[90%] md:w-auto flex justify-center" in:fade={{ delay: 1500, duration: 500 }}>
    <button 
      class="w-full md:w-auto px-8 md:px-12 py-3 md:py-4 bg-accent-green text-white font-extrabold text-2xl md:text-3xl uppercase border-chunky rounded-2xl shadow-chunky hover:-translate-y-1 hover:shadow-chunky-hover active:translate-y-1 active:shadow-none transition-all rotate-1 md:rotate-2" 
      onclick={() => location.reload()}
    >
      Main Lagi
    </button>
  </div>

</div>

