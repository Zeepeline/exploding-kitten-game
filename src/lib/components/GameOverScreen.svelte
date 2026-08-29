<script lang="ts">
  import Avatar from '$lib/components/ui/Avatar.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';
  import { audio } from '$lib/utils/audio';
  import confetti from 'canvas-confetti';
  import { onMount } from 'svelte';
  import { elasticOut } from 'svelte/easing';
  import { fade, fly, scale } from 'svelte/transition';
  import AnimatedCat from './AnimatedCat.svelte';

  onMount(() => {
    // Play winner victory audio
    audio.playOdeToJoy();

    // Trigger celebratory confetti burst
    const duration = 4 * 1000;
    const animationEnd = Date.now() + duration;

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval: ReturnType<typeof setInterval> = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);

    return () => {
      clearInterval(interval);
      audio.stopOdeToJoy();
    };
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
      const p = gameStore.state.players.find((x) => x.id === deadIds[i]);
      if (p && !list.find((l) => l.id === p.id)) {
        list.push({ ...p, rank: currentRank });
        currentRank++;
      }
    }

    // Fallback if some players are neither winner nor dead
    gameStore.state.players.forEach((p) => {
      if (!list.find((l) => l.id === p.id)) {
        list.push({ ...p, rank: currentRank });
        currentRank++;
      }
    });

    return list;
  });

  // Podium 3 Teratas
  let topThree = $derived(ranking.slice(0, 3));
  // Sisa pemain (Peringkat 4+)
  let restPlayers = $derived(ranking.slice(3));

  function getRankBadge(rank: number) {
    switch (rank) {
      case 1:
        return {
          label: '#1 CHAMPION',
          bg: 'bg-amber-400',
          border: 'border-brand-dark',
          text: 'text-brand-dark',
          glow: 'shadow-[0_0_25px_rgba(251,191,36,0.8)]'
        };
      case 2:
        return {
          label: '#2 RUNNER UP',
          bg: 'bg-slate-300',
          border: 'border-brand-dark',
          text: 'text-brand-dark',
          glow: 'shadow-[0_0_15px_rgba(203,213,225,0.8)]'
        };
      case 3:
        return {
          label: '#3 THIRD',
          bg: 'bg-amber-700',
          border: 'border-brand-dark',
          text: 'text-white',
          glow: 'shadow-[0_0_15px_rgba(180,83,9,0.5)]'
        };
      default:
        return {
          label: `#${rank}`,
          bg: 'bg-gray-100',
          border: 'border-brand-dark',
          text: 'text-gray-700',
          glow: ''
        };
    }
  }
</script>

<div
  class="relative flex h-dvh w-screen flex-col items-center justify-between overflow-hidden bg-linear-to-b from-amber-400 via-orange-500 to-amber-600 p-4 md:p-8"
>
  <!-- Background Sunburst & Halftone Pattern with Smooth Radial Vignette Gradient -->
  <div class="bg-sunburst pointer-events-none"></div>
  <div
    class="pointer-events-none absolute inset-0 z-0 bg-radial from-amber-300/40 via-transparent to-orange-950/60"
  ></div>
  <div class="bg-halftone pointer-events-none absolute inset-0"></div>
  <div
    class="pointer-events-none absolute inset-0 z-0 bg-linear-to-t from-orange-900/40 via-transparent to-amber-200/20"
  ></div>

  <!-- Header Victory Title -->
  <div
    class="relative z-20 mt-2 flex flex-col items-center text-center md:mt-4"
    in:fly={{ y: -60, duration: 800, easing: elasticOut }}
  >
    <div
      class="border-brand-dark text-brand-dark inline-flex items-center gap-2 rounded-full border-3 bg-white px-4 py-1 text-xs font-black tracking-widest uppercase shadow-[3px_3px_0px_var(--color-brand-dark)] md:text-sm"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        class="h-4 w-4 text-amber-500"
      >
        <path
          d="M5 3h14v2H5V3zm0 4h14v2c0 3.86-3.14 7-7 7s-7-3.14-7-7V7zm2 2v2c0 2.76 2.24 5 5 5s5-2.24 5-5V9H7zm-5-2h2v4c0 2.21 1.79 4 4 4v2c-3.31 0-6-2.69-6-6V7zm20 0v4c0 3.31-2.69 6-6 6v-2c2.21 0 4-1.79 4-4V7h2zM9 19h6v2H9v-2zm-2 3h10v2H7v-2z"
        />
      </svg>
      <span>PERTANDINGAN SELESAI</span>
    </div>

    <h1
      class="mt-1 text-5xl font-black tracking-tight text-white uppercase drop-shadow-[0_8px_0_#1c1c1c] md:text-7xl lg:text-8xl"
      style="-webkit-text-stroke: 4px #1c1c1c; filter: drop-shadow(6px 6px 0px #1c1c1c);"
    >
      {winner ? 'JUARA KUCING!' : 'PERMAINAN SERI!'}
    </h1>
  </div>

  <!-- Main Leaderboard Section (Card Grid & Modern Podiums) -->
  <div
    class="relative z-20 my-auto flex w-full max-w-4xl flex-col items-center gap-4 overflow-y-auto px-4 py-4 md:py-6"
  >
    <!-- Top 3 Podium Cards -->
    <div
      class="grid w-full grid-cols-1 items-end justify-center gap-4 pt-6 sm:grid-cols-3 md:gap-6 md:pt-8"
    >
      <!-- 2nd Place (Kiri) -->
      {#if topThree[1]}
        {@const p2 = topThree[1]}
        {@const b2 = getRankBadge(2)}
        <div
          class="border-brand-dark order-2 flex flex-col items-center rounded-3xl border-4 bg-white/95 p-4 text-center shadow-[4px_4px_0px_var(--color-brand-dark)] backdrop-blur-sm transition-transform hover:-translate-y-1 sm:order-1 md:p-6"
          in:fly={{ y: 50, duration: 700, delay: 200 }}
        >
          <div
            class="mb-3 rounded-full {b2.bg} border-brand-dark text-brand-dark border-2 px-3 py-0.5 text-xs font-black"
          >
            {b2.label}
          </div>

          <div class="relative my-2">
            <Avatar player={p2} class="h-16 w-16 border-4 md:h-20 md:w-20" />
            <div
              class="border-brand-dark absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-slate-200 shadow-sm"
            >
              <span class="text-xs font-black text-slate-700">2</span>
            </div>
          </div>

          <h3
            class="text-brand-dark mt-2 w-full truncate text-base font-black md:text-lg"
          >
            {p2.name}
          </h3>
          <span
            class="text-[11px] font-bold tracking-wide text-gray-500 uppercase"
          >
            {p2.isBot ? 'AI Bot' : 'Player'}
          </span>
          {#if p2.id === gameStore.localPlayer?.id}
            <span
              class="border-brand-dark mt-2 rounded-full border bg-amber-200 px-2 py-0.5 text-[10px] font-black"
            >
              KAMU
            </span>
          {/if}
        </div>
      {/if}

      <!-- 1st Place (Tengah / Terbesar) -->
      {#if topThree[0]}
        {@const p1 = topThree[0]}
        {@const b1 = getRankBadge(1)}
        <div
          class="border-brand-dark order-1 flex flex-col items-center rounded-3xl border-4 bg-linear-to-b from-amber-50 to-white p-5 text-center shadow-[6px_6px_0px_var(--color-brand-dark)] sm:order-2 md:p-7 {b1.glow}"
          in:scale={{
            start: 0.8,
            duration: 800,
            delay: 100,
            easing: elasticOut
          }}
        >
          <div
            class="border-brand-dark text-brand-dark mb-3 animate-pulse rounded-full border-3 bg-amber-400 px-4 py-1 text-xs font-black md:text-sm"
          >
            {b1.label}
          </div>

          <div class="relative my-1 w-28 md:w-36">
            <AnimatedCat />
            <div
              class="border-brand-dark absolute -top-3 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-3 bg-amber-400 p-1.5 shadow-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                class="text-brand-dark h-full w-full"
              >
                <path
                  d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"
                />
              </svg>
            </div>
          </div>

          <h2
            class="text-brand-dark mt-2 w-full truncate text-lg font-black md:text-2xl"
          >
            {p1.name}
          </h2>
          <span
            class="text-xs font-black tracking-widest text-amber-700 uppercase"
          >
            {p1.isBot ? 'Bot Pemenang' : 'Juara Bertahan'}
          </span>
          {#if p1.id === gameStore.localPlayer?.id}
            <span
              class="border-brand-dark bg-accent-green text-brand-dark mt-2 rounded-full border-2 px-3 py-0.5 text-xs font-black shadow-sm"
            >
              ANDA MENANG!
            </span>
          {/if}
        </div>
      {/if}

      <!-- 3rd Place (Kanan) -->
      {#if topThree[2]}
        {@const p3 = topThree[2]}
        {@const b3 = getRankBadge(3)}
        <div
          class="border-brand-dark order-3 flex flex-col items-center rounded-3xl border-4 bg-white/95 p-4 text-center shadow-[4px_4px_0px_var(--color-brand-dark)] backdrop-blur-sm transition-transform hover:-translate-y-1 md:p-6"
          in:fly={{ y: 50, duration: 700, delay: 300 }}
        >
          <div
            class="border-brand-dark mb-3 rounded-full border-2 bg-amber-700 px-3 py-0.5 text-xs font-black text-white"
          >
            {b3.label}
          </div>

          <div class="relative my-2">
            <Avatar player={p3} class="h-16 w-16 border-4 md:h-20 md:w-20" />
            <div
              class="border-brand-dark absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-amber-700 shadow-sm"
            >
              <span class="text-xs font-black text-white">3</span>
            </div>
          </div>

          <h3
            class="text-brand-dark mt-2 w-full truncate text-base font-black md:text-lg"
          >
            {p3.name}
          </h3>
          <span
            class="text-[11px] font-bold tracking-wide text-gray-500 uppercase"
          >
            {p3.isBot ? 'AI Bot' : 'Player'}
          </span>
          {#if p3.id === gameStore.localPlayer?.id}
            <span
              class="border-brand-dark mt-2 rounded-full border bg-amber-200 px-2 py-0.5 text-[10px] font-black"
            >
              KAMU
            </span>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Rest of the Players (Rank 4, 5, etc.) List -->
    {#if restPlayers.length > 0}
      <div
        class="border-brand-dark mt-3 flex w-full flex-col gap-2 rounded-2xl border-3 bg-white/95 p-3.5 shadow-[4px_4px_0px_var(--color-brand-dark)] backdrop-blur-sm"
      >
        <div
          class="flex items-center gap-1.5 px-2 text-xs font-black tracking-wider text-gray-500 uppercase"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="h-3.5 w-3.5 text-gray-400"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
            />
          </svg>
          <span>Pemain Lainnya yang Tereliminasi:</span>
        </div>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {#each restPlayers as rp (rp.id)}
            <div
              class="border-brand-dark flex items-center justify-between rounded-xl border-2 bg-linear-to-r from-red-50 to-neutral-100 p-2.5 px-3 shadow-[2px_2px_0px_rgba(0,0,0,0.15)] transition-transform hover:scale-[1.01]"
            >
              <div class="flex items-center gap-2.5">
                <span
                  class="border-brand-dark text-brand-dark flex h-6 w-6 items-center justify-center rounded-lg border bg-white text-xs font-black shadow-2xs"
                >
                  #{rp.rank}
                </span>
                <Avatar player={rp} class="h-8 w-8 border-2" />
                <div class="flex flex-col">
                  <span
                    class="text-brand-dark max-w-32 truncate text-xs font-black sm:max-w-36"
                  >
                    {rp.name}
                  </span>
                  <span class="text-[9px] font-bold text-gray-500">
                    {rp.isBot ? 'Bot' : 'Player'}
                  </span>
                </div>
                {#if rp.id === gameStore.localPlayer?.id}
                  <span
                    class="border-brand-dark py-0.2 rounded-md border bg-amber-200 px-1.5 text-[8px] font-black"
                  >
                    KAMU
                  </span>
                {/if}
              </div>
              <span
                class="border-brand-dark rounded-lg border bg-black px-2 py-0.5 text-[9px] font-black text-white uppercase shadow-2xs"
              >
                GUGUR
              </span>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <!-- Bottom CTA Actions -->
  <div
    class="relative z-30 mb-2 flex items-center justify-center gap-4 md:mb-4"
    in:fade={{ delay: 1000, duration: 400 }}
  >
    <Button
      variant="green"
      size="lg"
      class="border-4 px-8! py-3! text-xl! shadow-[4px_4px_0px_var(--color-brand-dark)] transition-transform hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] md:px-12! md:py-4! md:text-2xl!"
      onclick={() => location.reload()}
    >
      MAIN LAGI
    </Button>
  </div>
</div>

<style>
  @keyframes spin-slow {
    0% {
      transform: translate(-50%, -50%) rotate(0deg);
    }
    100% {
      transform: translate(-50%, -50%) rotate(360deg);
    }
  }
  .bg-sunburst {
    background: repeating-conic-gradient(
      from 0deg,
      #f97316 0deg 15deg,
      #facc15 15deg 30deg
    );
    width: 300vmax;
    height: 300vmax;
    position: absolute;
    top: 40%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation: spin-slow 60s linear infinite;
    z-index: 0;
    opacity: 0.9;
  }
  .bg-halftone {
    background-image: radial-gradient(#ea580c 1.5px, transparent 1.5px);
    background-size: 24px 24px;
    opacity: 0.25;
    z-index: 1;
  }
</style>
