<script lang="ts">
  import btnIcon1 from '$lib/assets/btn_icon_1.png';
  import btnIcon2 from '$lib/assets/btn_icon_2.png';
  import catarantulaIcon from '$lib/assets/catarantula_cat.png';
  import explodingIcon from '$lib/assets/exploding.jpeg';
  import AnimatedCat from '$lib/components/AnimatedCat.svelte';
  import InstructionsModal from '$lib/components/InstructionsModal.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import gsap from 'gsap';
  import { onMount } from 'svelte';

  let buttonsContainer: HTMLDivElement;
  let logoEl: HTMLDivElement;
  let isMuted = $state(audio.isMuted);
  let isInstructionsOpen = $state(false);

  function selectMode(mode: 'solo' | 'hotseat' | 'online') {
    try {
      audio.startBGM();
    } catch (e) {
      console.error("Audio BGM Error:", e);
    }
    
    if (mode === 'online') {
      const room = prompt("Masukkan Room ID (Kosongkan untuk buat baru):");
      if (room !== null) {
        gameStore.setGameMode(mode, room.trim().toUpperCase() || undefined);
      }
    } else {
      gameStore.setGameMode(mode);
    }
  }

  function toggleMute() {
    isMuted = audio.toggleMute();
  }

  onMount(() => {
    // Buttons entry animation
    if (buttonsContainer) {
      gsap.from(buttonsContainer.children, {
        y: 100,
        opacity: 0,
        scale: 0.8,
        duration: 0.8,
        stagger: 0.15,
        ease: "back.out(1.5)"
      });
    }

    // Logo entry animation
    if (logoEl) {
      gsap.from(logoEl, {
        x: -100,
        opacity: 0,
        rotation: -20,
        duration: 1,
        ease: "elastic.out(1, 0.5)"
      });
    }
  });
</script>

<div class="h-screen w-screen relative overflow-hidden bg-[#F9F9F9]">
  <!-- Subtle pattern -->
  <div class="absolute inset-0 z-0" style="background-image: radial-gradient(#e5e7eb 1px, transparent 1px); background-size: 24px 24px;"></div>

  <!-- Top Right Actions -->
  <div class="absolute top-6 right-6 md:top-10 md:right-10 z-50 flex gap-4">
    <!-- Instructions Button -->
    <button 
      class="w-12 h-12 bg-accent-yellow border-4 border-brand-dark rounded-full shadow-[4px_4px_0px_var(--color-brand-dark)] flex items-center justify-center text-xl font-bold transition-transform hover:scale-110 active:scale-95"
      onclick={() => { audio.playHover(); isInstructionsOpen = true; }}
      aria-label="Cara Bermain"
      title="Cara Bermain"
    >
      ❓
    </button>

    <!-- Audio Toggle Button -->
    <button 
      class="w-12 h-12 bg-white border-4 border-brand-dark rounded-full shadow-[4px_4px_0px_var(--color-brand-dark)] flex items-center justify-center text-xl transition-transform hover:scale-110 active:scale-95"
      onclick={toggleMute}
      aria-label="Toggle Mute"
      title="Toggle BGM"
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  </div>

  <!-- Logo -->
  <div class="absolute top-8 left-8 md:top-12 md:left-12 z-30" bind:this={logoEl}>
    <h1 class="text-[3.5rem] md:text-[5.5rem] font-black uppercase rotate-[-5deg] tracking-tighter leading-none"
        style="-webkit-text-stroke: 4px #1c1c1c; paint-order: stroke fill; filter: drop-shadow(5px 5px 0px rgba(0,0,0,1));">
      <span class="text-brand-red inline-block">EXPLODING</span><br/>
      <span class="text-white inline-block">KITTENS</span>
    </h1>
  </div>

  <!-- Particles / Small Decorations -->
  <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-60">
    <div class="absolute top-[15%] left-[25%] text-3xl animate-pulse" style="animation-duration: 2s;">✨</div>
    <div class="absolute bottom-[25%] right-[15%] text-4xl animate-bounce" style="animation-duration: 3s;">💥</div>
    <div class="absolute top-[45%] right-[35%] text-2xl animate-pulse" style="animation-duration: 1.5s;">🐾</div>
    <div class="absolute bottom-[40%] left-[15%] text-3xl animate-bounce" style="animation-duration: 4s;">💣</div>
    <div class="absolute top-[30%] right-[8%] text-3xl animate-pulse" style="animation-duration: 2.5s;">✨</div>
    <div class="absolute top-[10%] left-[50%] text-xl animate-ping" style="animation-duration: 3s;">💥</div>
  </div>

  <!-- Floating Background Cards -->
  <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-[0.25]">
    <!-- Layer 1: Back (Smaller, Blurry) -->
    <!-- Far Top Left -->
    <div class="absolute top-[8%] left-[8%] floating-card" style="animation-delay: 0s;">
      <img src="/cards/defuse.jpg" alt="bg-card" class="w-32 md:w-52 rounded-2xl rotate-15 blur-[3px]" />
    </div>
    <!-- Far Top Right -->
    <div class="absolute top-[12%] right-[12%] floating-card" style="animation-delay: 3s;">
      <img src="/cards/skip.jpg" alt="bg-card" class="w-28 md:w-44 rounded-2xl rotate-[-25deg] blur-xs" />
    </div>
    <!-- Mid Bottom Left -->
    <div class="absolute bottom-[25%] left-[15%] floating-card" style="animation-delay: 1.2s;">
      <img src="/cards/catomic_bomb.jpg" alt="bg-card" class="w-36 md:w-56 rounded-2xl rotate-35 blur-[3px]" />
    </div>
    <!-- Mid Bottom Right -->
    <div class="absolute bottom-[35%] right-[10%] floating-card" style="animation-delay: 2.2s;">
      <img src="/cards/pot_luck_dog_pile_until_it_reaches_the_stars.jpg" alt="bg-card" class="w-32 md:w-48 rounded-2xl -rotate-15 blur-xs" />
    </div>
    <!-- Center (Deep Background) -->
    <div class="absolute top-[30%] left-[45%] -translate-x-1/2 floating-card" style="animation-delay: 1.5s;">
      <img src="/cards/shuffle.jpg" alt="bg-card" class="w-32 md:w-48 rounded-2xl rotate-12 blur-[5px] opacity-70" />
    </div>
    <div class="absolute top-[50%] right-[45%] translate-x-1/2 floating-card" style="animation-delay: 0.8s;">
      <img src="/cards/exploding_kitten.jpg" alt="bg-card" class="w-28 md:w-44 rounded-2xl -rotate-15 blur-[6px] opacity-70" />
    </div>
    <div class="absolute bottom-[20%] left-[50%] -translate-x-1/2 floating-card" style="animation-delay: 2.8s;">
      <img src="/cards/attack.jpg" alt="bg-card" class="w-36 md:w-56 rounded-2xl rotate-[8deg] blur-[5px] opacity-70" />
    </div>

    <!-- Layer 2: Mid (Medium size, slightly blurry) -->
    <!-- Top Center-Left -->
    <div class="absolute top-[-5%] left-[30%] floating-card" style="animation-delay: 2.5s;">
      <img src="/cards/nope_a_jackanope_bounds_into_the_room.jpg" alt="bg-card" class="w-40 md:w-60 rounded-2xl rotate-6 blur-[2px]" />
    </div>
    <!-- Bottom Center-Right -->
    <div class="absolute bottom-[-10%] right-[30%] floating-card" style="animation-delay: 0.5s;">
      <img src="/cards/attack.jpg" alt="bg-card" class="w-44 md:w-64 rounded-2xl rotate-[-10deg] blur-[2px]" />
    </div>
    <!-- Top Center-Right -->
    <div class="absolute top-[-15%] right-[35%] floating-card" style="animation-delay: 1.8s;">
      <img src="/cards/exploding_kitten.jpg" alt="bg-card" class="w-40 md:w-64 rounded-2xl rotate-20 blur-[2px]" />
    </div>
    <!-- Bottom Center-Left -->
    <div class="absolute bottom-[-5%] left-[40%] floating-card" style="animation-delay: 3.5s;">
      <img src="/cards/defuse.jpg" alt="bg-card" class="w-36 md:w-56 rounded-2xl rotate-[-25deg] blur-[2px]" />
    </div>
    <!-- Extreme Left Middle -->
    <div class="absolute top-[45%] left-[-8%] floating-card" style="animation-delay: 0.8s;">
      <img src="/cards/shuffle.jpg" alt="bg-card" class="w-48 md:w-72 rounded-2xl rotate-12 blur-[1px]" />
    </div>

    <!-- Layer 3: Front (Huge, Sharp, mostly pushed out to the far edges) -->
    <!-- Extreme Bottom Left Edge -->
    <div class="absolute bottom-[-10%] left-[-5%] floating-card" style="animation-delay: 1s;">
      <img src="/cards/exploding_kitten.jpg" alt="bg-card" class="w-56 md:w-80 rounded-2xl -rotate-20" />
    </div>
    <!-- Extreme Top Left Edge -->
    <div class="absolute top-[-10%] left-[-5%] floating-card" style="animation-delay: 1.5s;">
      <img src="/cards/see_the_future.jpg" alt="bg-card" class="w-52 md:w-80 rounded-2xl -rotate-15" />
    </div>
    <!-- Extreme Middle Right Edge -->
    <div class="absolute top-[35%] right-[-15%] floating-card" style="animation-delay: 3.2s;">
      <img src="/cards/skip.jpg" alt="bg-card" class="w-60 md:w-96 rounded-2xl rotate-25" />
    </div>
    <!-- Extreme Top Right Edge -->
    <div class="absolute top-[-10%] right-[-5%] floating-card" style="animation-delay: 2.8s;">
      <img src="/cards/catomic_bomb.jpg" alt="bg-card" class="w-48 md:w-72 rounded-2xl rotate-15" />
    </div>
    <!-- Extreme Bottom Right Edge -->
    <div class="absolute bottom-[-15%] right-[5%] floating-card" style="animation-delay: 0.2s;">
      <img src="/cards/nope_a_jackanope_bounds_into_the_room.jpg" alt="bg-card" class="w-56 md:w-80 rounded-2xl rotate-[-30deg]" />
    </div>
  </div>

  <!-- Animated Cat Character -->
  <div class="absolute bottom-[15%] left-1/3 -translate-x-1/2 lg:translate-x-[-70%] w-87.5 md:w-137.5 lg:w-212.5 z-10 pointer-events-none drop-shadow-2xl">
    <AnimatedCat />
  </div>

  <!-- Main Content Area -->
  <div class="absolute inset-0 pt-36 pb-8 px-4 md:px-12 flex flex-col lg:flex-row items-center justify-center lg:justify-end gap-10 lg:gap-8 z-20 overflow-y-auto overscroll-none">
    
    <div class="flex flex-col items-center justify-center lg:mr-24 gap-12 sm:gap-8 mt-8 sm:mt-0" bind:this={buttonsContainer}>
      
      <!-- Call to Action Text -->
      <div class="w-full flex justify-center z-30">
        <div class="bg-white px-6 py-2 rounded-full border-4 border-brand-dark shadow-[4px_4px_0_var(--color-brand-dark)] -rotate-2 animate-bounce">
          <h2 class="text-xl md:text-2xl font-black text-brand-dark uppercase tracking-wider m-0 leading-none">
            Choose Your Mode!
          </h2>
        </div>
      </div>

      <!-- Grid Container for Buttons -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-20 sm:gap-x-12 sm:gap-y-24 justify-items-center w-full mt-12 sm:mt-16">
        
        <!-- PLAY WITH YOURSELF (SOLO) -->
        <button 
          class="w-64 sm:w-72 h-48 sm:h-56 bg-[#4BA3D7] border-[6px] border-brand-dark rounded-3xl shadow-[8px_8px_0px_var(--color-brand-dark)] relative flex flex-col justify-end p-4 transition-all hover:scale-105 active:scale-95 active:shadow-[4px_4px_0px_var(--color-brand-dark)] rotate-[-4deg]"
          onclick={() => selectMode('solo')}
          onmouseenter={() => audio.playHover()}
        >
          <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 sm:border-[6px] border-brand-dark shadow-[4px_4px_0_rgba(0,0,0,1)] bg-white z-20 group-hover:-translate-y-2 transition-transform flex items-center justify-center">
            <img src={btnIcon1} alt="Solo" class="w-full h-full object-cover" />
          </div>
          <div class="text-center">
            <h2 class="text-white font-extrabold text-2xl sm:text-3xl uppercase text-shadow-chunky mb-2 leading-none">Play With<br>Yourself</h2>
            <p class="text-white font-bold text-[10px] sm:text-xs uppercase leading-tight drop-shadow-md px-2">Duel offline with up to four crafty AI opponents</p>
          </div>
        </button>

        <!-- PLAY WITH FRIENDS (HOTSEAT) -->
        <button 
          class="w-64 sm:w-72 h-48 sm:h-56 bg-[#E79F17] border-[6px] border-brand-dark rounded-3xl shadow-[8px_8px_0px_var(--color-brand-dark)] relative flex flex-col justify-end p-4 transition-all hover:scale-105 active:scale-95 active:shadow-[4px_4px_0px_var(--color-brand-dark)] rotate-3"
          onclick={() => selectMode('hotseat')}
          onmouseenter={() => audio.playHover()}
        >
          <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 sm:border-[6px] border-brand-dark shadow-[4px_4px_0_rgba(0,0,0,1)] bg-white z-20 group-hover:-translate-y-2 transition-transform flex items-center justify-center">
            <img src={explodingIcon} alt="Hotseat" class="w-full h-full object-cover" />
          </div>
          <div class="text-center">
            <h2 class="text-white font-extrabold text-2xl sm:text-3xl uppercase text-shadow-chunky mb-2 leading-none">Play With<br>Friends</h2>
            <p class="text-white font-bold text-[10px] sm:text-xs uppercase leading-tight drop-shadow-md px-2">Gather your litter of friends around a single device!</p>
          </div>
        </button>

        <!-- PLAY WITH OTHERS (ONLINE) -->
        <button 
          class="w-64 sm:w-72 h-48 sm:h-56 bg-[#5CB030] border-[6px] border-brand-dark rounded-3xl shadow-[8px_8px_0px_var(--color-brand-dark)] relative flex flex-col justify-end p-4 transition-all hover:scale-105 active:scale-95 active:shadow-[4px_4px_0px_var(--color-brand-dark)] -rotate-2"
          onclick={() => selectMode('online')}
          onmouseenter={() => audio.playHover()}
        >
          <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 sm:border-[6px] border-brand-dark shadow-[4px_4px_0_rgba(0,0,0,1)] bg-white z-20 group-hover:-translate-y-2 transition-transform flex items-center justify-center">
            <img src={btnIcon2} alt="Online" class="w-full h-full object-cover" />
          </div>
          <div class="text-center">
            <h2 class="text-white font-extrabold text-2xl sm:text-3xl uppercase text-shadow-chunky mb-2 leading-none">Play With<br>Others</h2>
            <p class="text-white font-bold text-[10px] sm:text-xs uppercase leading-tight drop-shadow-md px-2">Face off against online foes using a private room code!</p>
          </div>
        </button>

        <!-- CARA BERMAIN -->
        <button 
          class="w-64 sm:w-72 h-48 sm:h-56 bg-[#E91E63] border-[6px] border-brand-dark rounded-3xl shadow-[8px_8px_0px_var(--color-brand-dark)] relative flex flex-col justify-end p-4 transition-all hover:scale-105 active:scale-95 active:shadow-[4px_4px_0px_var(--color-brand-dark)] rotate-1"
          onclick={() => { audio.playHover(); isInstructionsOpen = true; }}
          onmouseenter={() => audio.playHover()}
        >
          <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 sm:border-[6px] border-brand-dark shadow-[4px_4px_0_rgba(0,0,0,1)] bg-white z-20 group-hover:-translate-y-2 transition-transform flex items-center justify-center">
            <img src={catarantulaIcon} alt="Cara Bermain" class="w-full h-full object-cover" />
          </div>
          <div class="text-center">
            <h2 class="text-white font-extrabold text-2xl sm:text-3xl uppercase text-shadow-chunky mb-2 leading-none">Cara<br>Bermain</h2>
            <p class="text-white font-bold text-[10px] sm:text-xs uppercase leading-tight drop-shadow-md px-2">Pelajari cara bertahan hidup dari ledakan kucing!</p>
          </div>
        </button>

      </div>
    </div>
  </div>

  <InstructionsModal 
    isOpen={isInstructionsOpen} 
    onClose={() => isInstructionsOpen = false} 
  />
</div>

<style>
  .floating-card {
    animation: bgFloat 6s ease-in-out infinite;
  }

  @keyframes bgFloat {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-20px);
    }
  }
</style>
