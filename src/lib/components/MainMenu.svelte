<script lang="ts">
  import btnIcon1 from '$lib/assets/btn_icon_1.png';
  import btnIcon2 from '$lib/assets/btn_icon_2.png';
  import catarantulaIcon from '$lib/assets/catarantula_cat.png';
  import explodingIcon from '$lib/assets/exploding.jpeg';
  import AnimatedCat from '$lib/components/AnimatedCat.svelte';
  import InstructionsModal from '$lib/components/InstructionsModal.svelte';
  import FloatingBackgroundCards from '$lib/components/menu/FloatingBackgroundCards.svelte';
  import ModeCardButton from '$lib/components/menu/ModeCardButton.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import gsap from 'gsap';
  import { onMount } from 'svelte';

  import Modal from '$lib/components/ui/Modal.svelte';

  let buttonsContainer: HTMLDivElement;
  let logoEl: HTMLDivElement;
  let isMuted = $state(audio.isMuted);
  let isInstructionsOpen = $state(false);

  // Online Room Dialog State
  let isRoomModalOpen = $state(false);
  let roomCodeInput = $state('');

  function selectMode(mode: 'solo' | 'hotseat' | 'online') {
    try {
      audio.startBGM();
    } catch (e) {
      console.error('Audio BGM Error:', e);
    }

    if (mode === 'online') {
      roomCodeInput = '';
      isRoomModalOpen = true;
    } else {
      gameStore.setGameMode(mode);
    }
  }

  function handleConfirmRoom() {
    audio.playHover();
    const cleanRoom = roomCodeInput.trim().toUpperCase();
    isRoomModalOpen = false;
    gameStore.setGameMode('online', cleanRoom || undefined);
  }

  function toggleMute() {
    isMuted = audio.toggleMute();
  }

  onMount(() => {
    // Buttons entry animation
    if (buttonsContainer) {
      const items = buttonsContainer.querySelectorAll('button, .grid > *');
      gsap.from(items, {
        y: 60,
        opacity: 0,
        scale: 0.8,
        duration: 0.8,
        stagger: 0.1,
        ease: 'back.out(1.5)',
        clearProps: 'opacity,visibility'
      });
    }

    // Logo entry animation
    if (logoEl) {
      gsap.from(logoEl, {
        x: -100,
        opacity: 0,
        rotation: -20,
        duration: 1,
        ease: 'elastic.out(1, 0.5)',
        clearProps: 'all'
      });
    }
  });
</script>

<div class="relative h-dvh w-screen overflow-hidden bg-[#F9F9F9]">
  <!-- Subtle pattern -->
  <div
    class="absolute inset-0 z-0"
    style="background-image: radial-gradient(#e5e7eb 1px, transparent 1px); background-size: 24px 24px;"
  ></div>

  <!-- Top Right Actions -->
  <div class="absolute top-6 right-6 z-50 flex gap-4 md:top-10 md:right-10">
    <!-- Instructions Button -->
    <button
      class={[
        'h-12 w-12 rounded-full border-4 text-xl font-bold',
        'bg-accent-yellow border-brand-dark',
        'shadow-[4px_4px_0px_var(--color-brand-dark)]',
        'flex items-center justify-center',
        'transition-transform hover:scale-110 active:scale-95'
      ]}
      onclick={() => {
        audio.playHover();
        isInstructionsOpen = true;
      }}
      aria-label="Cara Bermain"
      title="Cara Bermain"
    >
      ❓
    </button>

    <!-- Audio Toggle Button -->
    <button
      class={[
        'h-12 w-12 rounded-full border-4 bg-white text-xl',
        'border-brand-dark shadow-[4px_4px_0px_var(--color-brand-dark)]',
        'flex items-center justify-center',
        'transition-transform hover:scale-110 active:scale-95'
      ]}
      onclick={toggleMute}
      aria-label="Toggle Mute"
      title="Toggle BGM"
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  </div>

  <!-- Logo -->
  <div
    class="absolute top-8 left-8 z-30 md:top-12 md:left-12"
    bind:this={logoEl}
  >
    <h1
      class="rotate-[-5deg] text-[3.5rem] leading-none font-black tracking-tighter uppercase md:text-[5.5rem]"
      style="-webkit-text-stroke: 4px #1c1c1c; paint-order: stroke fill; filter: drop-shadow(5px 5px 0px rgba(0,0,0,1));"
    >
      <span class="text-brand-red inline-block">EXPLODING</span><br />
      <span class="inline-block text-white">KITTENS</span>
    </h1>
  </div>

  <!-- Particles & Floating Background Cards -->
  <FloatingBackgroundCards />

  <!-- Animated Cat Character -->
  <div
    class="pointer-events-none absolute bottom-[15%] left-1/3 z-10 w-87.5 -translate-x-1/2 drop-shadow-2xl md:w-137.5 lg:w-212.5 lg:translate-x-[-70%]"
  >
    <AnimatedCat />
  </div>

  <!-- Main Content Area -->
  <div
    class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 overflow-y-auto overscroll-none px-3 pt-28 pb-4 sm:gap-10 sm:px-12 sm:pt-36 sm:pb-8 lg:flex-row lg:justify-end lg:gap-8"
  >
    <div
      class="mt-2 flex w-full max-w-sm flex-col items-center justify-center gap-6 sm:mt-0 sm:max-w-none sm:gap-12 lg:mr-24"
      bind:this={buttonsContainer}
    >
      <!-- Call to Action Text -->
      <div class="z-30 flex w-full justify-center">
        <div
          class="border-brand-dark -rotate-2 animate-bounce rounded-full border-3 bg-white px-4 py-1.5 shadow-[3px_3px_0_var(--color-brand-dark)] sm:border-4 sm:px-6 sm:py-2 sm:shadow-[4px_4px_0_var(--color-brand-dark)]"
        >
          <h2
            class="text-brand-dark m-0 text-sm leading-none font-black tracking-wider uppercase sm:text-xl md:text-2xl"
          >
            Choose Your Mode!
          </h2>
        </div>
      </div>

      <!-- Grid Container for Buttons: 2 Columns on ALL screens (Compact 2x2 on Mobile) -->
      <div
        class="mt-8 grid w-full max-w-xs grid-cols-2 justify-items-center gap-x-8 gap-y-12 sm:mt-16 sm:max-w-none sm:gap-x-12 sm:gap-y-24"
      >
        <!-- PLAY WITH YOURSELF (SOLO) -->
        <ModeCardButton
          title="Play With<br/>Yourself"
          subtitle="Duel offline with up to four crafty AI opponents"
          icon={btnIcon1}
          bgColor="bg-[#4BA3D7]"
          rotation="-4deg"
          onclick={() => selectMode('solo')}
        />

        <!-- PLAY WITH FRIENDS (HOTSEAT) -->
        <ModeCardButton
          title="Play With<br/>Friends"
          subtitle="Gather your litter of friends around a single device!"
          icon={explodingIcon}
          bgColor="bg-[#E79F17]"
          rotation="3deg"
          onclick={() => selectMode('hotseat')}
        />

        <!-- PLAY WITH OTHERS (ONLINE) -->
        <ModeCardButton
          title="Play With<br/>Others"
          subtitle="Face off against online foes using a private room code!"
          icon={btnIcon2}
          bgColor="bg-[#5CB030]"
          rotation="-2deg"
          onclick={() => selectMode('online')}
        />

        <!-- CARA BERMAIN -->
        <ModeCardButton
          title="Cara<br/>Bermain"
          subtitle="Pelajari cara bertahan hidup dari ledakan kucing!"
          icon={catarantulaIcon}
          bgColor="bg-[#E91E63]"
          rotation="1deg"
          onclick={() => {
            audio.playHover();
            isInstructionsOpen = true;
          }}
        />
      </div>
    </div>
  </div>

  <InstructionsModal
    isOpen={isInstructionsOpen}
    onClose={() => (isInstructionsOpen = false)}
  />

  <!-- Custom Enter Room ID Modal -->
  <Modal
    isOpen={isRoomModalOpen}
    onclose={() => (isRoomModalOpen = false)}
    class="max-w-md p-6 text-center"
  >
    <div class="relative flex flex-col items-center">
      <span
        class="bg-accent-blue text-brand-dark border-brand-dark -rotate-2 rounded-full border-[3px] px-3.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0px_var(--color-brand-dark)]"
      >
        Multiplayer Online
      </span>

      <h2
        class="text-brand-dark mt-3 text-2xl font-black tracking-tight uppercase md:text-3xl"
      >
        Masukkan Kode Room
      </h2>

      <p class="text-brand-gray mt-1 text-xs font-bold md:text-sm">
        Masukkan kode room untuk bergabung, atau kosongkan untuk otomatis
        membuat room baru.
      </p>

      <div class="mt-5 w-full">
        <input
          type="text"
          bind:value={roomCodeInput}
          placeholder="CONTOH: 4K8Z (OPSIONAL)"
          maxlength="8"
          class="border-brand-dark focus:ring-accent-blue text-brand-dark w-full rounded-2xl border-4 bg-white p-3 text-center text-lg font-black tracking-widest uppercase shadow-[3px_3px_0px_var(--color-brand-dark)] focus:ring-4 focus:outline-none"
          onkeydown={(e) => e.key === 'Enter' && handleConfirmRoom()}
        />
      </div>

      <div class="mt-6 flex w-full gap-3">
        <button
          type="button"
          class="border-brand-dark text-brand-dark flex-1 cursor-pointer rounded-xl border-3 bg-gray-200 py-3 text-xs font-black shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:bg-gray-300 active:translate-y-0.5 active:shadow-none"
          onclick={() => (isRoomModalOpen = false)}
        >
          BATAL
        </button>

        <button
          type="button"
          class="border-brand-dark bg-accent-yellow text-brand-dark flex-1 cursor-pointer rounded-xl border-3 py-3 text-xs font-black shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:bg-yellow-300 active:translate-y-0.5 active:shadow-none"
          onclick={handleConfirmRoom}
        >
          {roomCodeInput.trim() ? 'GABUNG ROOM' : 'BUAT ROOM BARU'}
        </button>
      </div>
    </div>
  </Modal>
</div>
