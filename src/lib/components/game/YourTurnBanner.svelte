<script lang="ts">
  import { fade, fly, scale } from 'svelte/transition';
  import { elasticOut, cubicOut } from 'svelte/easing';
  import AnimatedCat from '../AnimatedCat.svelte';

  let { show } = $props<{
    show: boolean;
  }>();
</script>

{#if show}
  <div
    class="pointer-events-none fixed inset-0 z-200 flex items-center justify-center overflow-hidden"
    transition:fade={{ duration: 200 }}
  >
    <!-- Background Dimmer (very subtle) -->
    <div class="absolute inset-0 bg-black/10"></div>

    <!-- Horizontal Glowing Banner -->
    <!-- Matches the straight horizontal banner with bright yellowish-white center and yellow top/bottom glow -->
    <div
      class="absolute flex h-40 w-[150vw] items-center justify-center border-y-4 border-y-[#ffd43e]/80 bg-linear-to-r from-transparent via-[#fff5c3] to-transparent shadow-[0_0_80px_rgba(253,224,71,0.6)] md:h-52"
      in:scale={{
        start: 1,
        opacity: 0,
        duration: 400,
        delay: 100,
        easing: cubicOut
      }}
      out:fade={{ duration: 300 }}
    >
      <div
        class="relative mx-auto flex w-full max-w-5xl items-center justify-center px-4"
      >
        <!-- Text -->
        <h1
          class="z-20 text-center text-3xl font-black tracking-tight uppercase sm:text-5xl md:pr-40 md:text-7xl lg:text-[6.5rem]"
          style="color: #FFD43E; -webkit-text-stroke: 2.5px #1c1c1c; filter: drop-shadow(3px 4px 0px #1c1c1c) drop-shadow(0px 8px 15px rgba(0,0,0,0.4));"
          in:scale={{
            start: 0.5,
            duration: 600,
            delay: 300,
            easing: elasticOut
          }}
        >
          GILIRAN KAMU
        </h1>

        <!-- Cat Character on the Right (Overlapping on desktop) -->
        <div
          class="absolute right-10 -bottom-16 z-30 hidden w-56 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] md:block md:w-80"
          in:fly={{ y: 80, x: 50, duration: 600, delay: 400, easing: cubicOut }}
        >
          <AnimatedCat />
        </div>
      </div>
    </div>
  </div>
{/if}
