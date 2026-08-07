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
    class="fixed inset-0 z-200 pointer-events-none flex items-center justify-center overflow-hidden"
    transition:fade={{ duration: 200 }}
  >
    <!-- Background Dimmer (very subtle) -->
    <div class="absolute inset-0 bg-black/10"></div>

    <!-- Horizontal Glowing Banner -->
    <!-- Matches the straight horizontal banner with bright yellowish-white center and yellow top/bottom glow -->
    <div 
      class="absolute w-[150vw] h-40 md:h-52 bg-linear-to-r from-transparent via-[#fff5c3] to-transparent flex items-center justify-center border-y-4 border-y-[#ffd43e]/80 shadow-[0_0_80px_rgba(253,224,71,0.6)]"
      in:scale={{ start: 1, opacity: 0, duration: 400, delay: 100, easing: cubicOut }}
      out:fade={{ duration: 300 }}
    >
      <div class="relative flex items-center justify-center w-full max-w-5xl mx-auto">
        
        <!-- Text -->
        <h1 
          class="text-[4.5rem] md:text-[6.5rem] font-black uppercase tracking-tight z-20"
          style="color: #FFD43E; -webkit-text-stroke: 4px #1c1c1c; filter: drop-shadow(4px 6px 0px #1c1c1c) drop-shadow(0px 8px 15px rgba(0,0,0,0.4)); padding-right: 180px;"
          in:scale={{ start: 0.5, duration: 600, delay: 300, easing: elasticOut }}
        >
          YOUR TURN
        </h1>

        <!-- Cat Character on the Right (Overlapping) -->
        <div 
          class="hidden md:block absolute right-10 -bottom-16 w-56 md:w-80 z-30 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
          in:fly={{ y: 80, x: 50, duration: 600, delay: 400, easing: cubicOut }}
        >
          <AnimatedCat />
        </div>

      </div>
    </div>
  </div>
{/if}
