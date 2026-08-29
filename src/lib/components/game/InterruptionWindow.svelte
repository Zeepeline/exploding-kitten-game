<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import { onDestroy } from 'svelte';

  let progress = $state(100);
  let animationFrame: number;
  let hasNope = $derived(
    gameStore.localPlayer.hand.some((c) => c.type === 'Nope')
  );

  function updateProgress() {
    if (!gameStore.state.interruptionPending) return;

    const now = Date.now();
    const timeoutAt = gameStore.state.interruptionPending.timeoutAt;
    const remaining = Math.max(0, timeoutAt - now);

    // 5000 is the full duration
    progress = (remaining / 5000) * 100;

    if (remaining > 0) {
      animationFrame = requestAnimationFrame(updateProgress);
    }
  }

  $effect(() => {
    if (gameStore.state.interruptionPending) {
      updateProgress();
    }
  });

  onDestroy(() => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
  });

  function throwNope() {
    const nopeCard = gameStore.localPlayer.hand.find((c) => c.type === 'Nope');
    if (nopeCard) {
      gameStore.playCards(gameStore.localPlayer.id, [nopeCard.id]);
    }
  }

  let isNoped = $derived(
    gameStore.state.interruptionPending
      ? gameStore.state.interruptionPending.nopeCount % 2 !== 0
      : false
  );
</script>

{#if gameStore.state.interruptionPending}
  <div
    class="pointer-events-auto relative z-50 flex flex-col items-center justify-center"
  >
    <!-- Circular Nope Button with Progress Ring -->
    <div class="relative flex items-center justify-center">
      <!-- SVG Countdown Ring -->
      <svg class="h-18 w-18 -rotate-90 md:h-22 md:w-22" viewBox="0 0 100 100">
        <!-- Background Track -->
        <circle
          cx="50"
          cy="50"
          r="42"
          class="stroke-brand-dark/20"
          stroke-width="8"
          fill="transparent"
        />
        <!-- Active Progress -->
        <circle
          cx="50"
          cy="50"
          r="42"
          class={isNoped ? 'stroke-accent-blue' : 'stroke-accent-red'}
          stroke-width="8"
          stroke-linecap="round"
          fill="transparent"
          stroke-dasharray="264"
          stroke-dashoffset={264 - (264 * progress) / 100}
          style="transition: stroke-dashoffset 0.1s linear;"
        />
      </svg>

      <!-- Center Circular Button -->
      <button
        type="button"
        disabled={!hasNope}
        onclick={throwNope}
        class="border-brand-dark absolute flex h-13 w-13 items-center justify-center rounded-full border-3 font-black tracking-wider uppercase shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all md:h-16 md:w-16 {hasNope
          ? isNoped
            ? 'bg-accent-blue hover:bg-accent-blue/90 text-white hover:scale-105 active:translate-y-0.5 active:shadow-none'
            : 'bg-accent-red hover:bg-accent-red/90 animate-pulse text-white hover:scale-105 active:translate-y-0.5 active:shadow-none'
          : 'cursor-not-allowed bg-gray-300 text-gray-500 opacity-60 shadow-none'}"
        title={hasNope
          ? isNoped
            ? 'YUP! (NOPE)'
            : 'NOPE!'
          : 'Tidak punya kartu Nope'}
      >
        <span class="text-xs font-black md:text-sm">
          {isNoped ? 'YUP!' : 'NOPE!'}
        </span>
      </button>
    </div>
  </div>
{/if}
