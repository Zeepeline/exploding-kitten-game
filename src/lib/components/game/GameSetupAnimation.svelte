<script lang="ts">
  import Avatar from '$lib/components/ui/Avatar.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';

  let { onComplete } = $props<{
    onComplete: () => void;
  }>();

  const players = $derived(gameStore.state.players);
  const numKittens = $derived(Math.max(1, players.length - 1));

  // Current animation step
  let currentStep = $state<
    'defuse' | 'initial_cards' | 'exploding_kittens' | 'shuffle'
  >('defuse');

  // Dealt state per player
  let dealtCardsMap = $state<
    Record<string, { defuse: boolean; handCount: number }>
  >({});

  // Active flying card (Hardware-accelerated CSS translation)
  interface ActiveFlight {
    id: number;
    type: 'Defuse' | 'InitialCard' | 'ExplodingKitten';
    dx: number; // pixel offset X from deck center
    dy: number; // pixel offset Y from deck center
    rotation: number;
  }

  let activeFlights = $state<ActiveFlight[]>([]);
  let flightIdCounter = 0;

  // Koordinat posisi melingkar pemain (% relative to arena container)
  function getPlayerPosition(index: number, total: number) {
    if (total === 1) return { x: 50, y: 80 };
    const angle = (90 + (index * 360) / total) * (Math.PI / 180);
    const radiusX = 40; // % lebar container
    const radiusY = 36; // % tinggi container
    return {
      x: 50 + radiusX * Math.cos(angle),
      y: 50 + radiusY * Math.sin(angle)
    };
  }

  function launchCardFlight(
    cardType: 'Defuse' | 'InitialCard' | 'ExplodingKitten',
    targetRelPos: { x: number; y: number },
    durationMs: number = 400
  ): Promise<void> {
    return new Promise((resolve) => {
      flightIdCounter++;
      const id = flightIdCounter;

      // Hitung translasi dari Center (50%, 50%) ke target
      // Estimasi jarak render arena (responsive scale)
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      const arenaW = isMobile ? 320 : 540;
      const arenaH = isMobile ? 340 : 420;

      const dx = ((targetRelPos.x - 50) / 100) * arenaW;
      const dy = ((targetRelPos.y - 50) / 100) * arenaH;

      const flight: ActiveFlight = {
        id,
        type: cardType,
        dx,
        dy,
        rotation: (Math.random() - 0.5) * 24
      };

      activeFlights.push(flight);

      setTimeout(() => {
        activeFlights = activeFlights.filter((x) => x.id !== id);
        resolve();
      }, durationMs);
    });
  }

  onMount(() => {
    let isCancelled = false;

    // Inisialisasi peta kartu tiap player
    const initialMap: Record<string, { defuse: boolean; handCount: number }> =
      {};
    players.forEach((p) => {
      initialMap[p.id] = { defuse: false, handCount: 0 };
    });
    dealtCardsMap = initialMap;

    async function runCinematicSequence() {
      // --- TAHAP 1: BAGIKAN DEFUSE SATU PER SATU DARI DEK ---
      currentStep = 'defuse';
      for (let i = 0; i < players.length; i++) {
        if (isCancelled) return;
        const p = players[i];
        const playerPos = getPlayerPosition(i, players.length);

        audio.playDraw();
        await launchCardFlight('Defuse', playerPos, 420);
        dealtCardsMap[p.id].defuse = true;
        await new Promise((r) => setTimeout(r, 80));
      }

      await new Promise((r) => setTimeout(r, 250));

      // --- TAHAP 2: BAGIKAN KARTU TANGAN AWAL (PUTARAN RINGAN) ---
      if (isCancelled) return;
      currentStep = 'initial_cards';
      audio.playShuffle();

      for (let round = 1; round <= 2; round++) {
        for (let i = 0; i < players.length; i++) {
          if (isCancelled) return;
          const p = players[i];
          const playerPos = getPlayerPosition(i, players.length);

          audio.playDraw();
          launchCardFlight('InitialCard', playerPos, 320);
          await new Promise((r) => setTimeout(r, 140));
          dealtCardsMap[p.id].handCount += 3;
        }
      }

      await new Promise((r) => setTimeout(r, 350));

      // --- TAHAP 3: MASUKKAN EXPLODING KITTENS KE TENGAH DEK ---
      if (isCancelled) return;
      currentStep = 'exploding_kittens';
      for (let k = 0; k < numKittens; k++) {
        if (isCancelled) return;
        audio.playDraw();

        // Bom meluncur dari atas ke tumpukan deck
        await launchCardFlight('ExplodingKitten', { x: 50, y: 50 }, 450);
        await new Promise((r) => setTimeout(r, 100));
      }

      await new Promise((r) => setTimeout(r, 200));

      // --- TAHAP 4: SHUFFLE DEK TERAKHIR ---
      if (isCancelled) return;
      currentStep = 'shuffle';
      audio.playShuffle();
      await new Promise((r) => setTimeout(r, 1000));

      if (!isCancelled) {
        onComplete();
      }
    }

    runCinematicSequence();

    return () => {
      isCancelled = true;
    };
  });
</script>

<div
  class="pointer-events-auto fixed inset-0 z-200 flex flex-col items-center justify-between overflow-hidden bg-black/80 p-4 backdrop-blur-md select-none sm:p-8"
  transition:fade={{ duration: 200 }}
>
  <!-- Background Glow -->
  <div
    class="pointer-events-none absolute -inset-20 bg-radial from-amber-500/20 via-transparent to-transparent blur-3xl"
  ></div>

  <!-- TOP HEADER -->
  <div class="relative z-10 mt-2 text-center sm:mt-4">
    <span
      class="bg-accent-yellow text-brand-dark border-brand-dark mb-2 inline-block animate-pulse rounded-full border-2 px-3 py-1 text-xs font-black tracking-widest uppercase shadow-[2px_2px_0px_var(--color-brand-dark)] md:text-sm"
    >
      Persiapan Meja Permainan
    </span>
    <h2
      class="text-2xl font-black tracking-tight text-white uppercase sm:text-4xl md:text-5xl"
      style="-webkit-text-stroke: 2px #1c1c1c; filter: drop-shadow(3px 3px 0px #1c1c1c);"
    >
      {#if currentStep === 'defuse'}
        Membagikan Kartu Defuse
      {:else if currentStep === 'initial_cards'}
        Membagikan Kartu Tangan Awal
      {:else if currentStep === 'exploding_kittens'}
        Menaruh {numKittens} Exploding Kitten ke Dek
      {:else}
        Mengocok Dek Permainan...
      {/if}
    </h2>
    <p class="mt-1 text-xs font-bold text-gray-200 sm:text-sm">
      {#if currentStep === 'defuse'}
        Setiap pemain menerima 1 kartu penyelamat (Defuse).
      {:else if currentStep === 'initial_cards'}
        Membagikan kartu aksi tangan ke seluruh pemain secara bergiliran.
      {:else if currentStep === 'exploding_kittens'}
        Jumlah bom = Jumlah pemain - 1 ({numKittens} Bom Aktif di dalam Dek).
      {:else}
        Dek siap! Giliran pertama akan segera dimulai!
      {/if}
    </p>
  </div>

  <!-- CENTER ARENA: Meja Melingkar -->
  <div
    class="relative my-auto flex h-full max-h-125 w-full max-w-3xl items-center justify-center"
  >
    <!-- Oval Table -->
    <div
      class="border-brand-dark/40 absolute h-80 w-[90%] max-w-162.5 rounded-[100px] border-4 bg-emerald-900/40 shadow-inner sm:h-95"
    ></div>

    <!-- Center Deck (Deck Source: 50% 50%) -->
    <div class="relative z-20 flex flex-col items-center justify-center">
      <div
        class="border-brand-dark bg-brand-red relative flex h-32 w-22 rotate-[-5deg] items-center justify-center overflow-hidden rounded-2xl border-4 shadow-[0_12px_30px_rgba(0,0,0,0.7)] sm:h-38 sm:w-26 {currentStep ===
        'shuffle'
          ? 'animate-spin'
          : ''}"
      >
        <PlayingCard isBack={true} class="h-full w-full object-cover" />

        {#if currentStep === 'shuffle'}
          <div class="absolute inset-0 animate-ping bg-white/50"></div>
        {/if}
      </div>

      <!-- Status badge shuffle -->
      {#if currentStep === 'shuffle'}
        <div
          class="bg-accent-yellow text-brand-dark border-brand-dark absolute -bottom-10 flex animate-bounce items-center gap-1.5 rounded-full border-3 px-4 py-1.5 text-xs font-black whitespace-nowrap shadow-[3px_3px_0px_var(--color-brand-dark)] sm:text-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="text-brand-dark h-4 w-4 animate-spin"
          >
            <path
              d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"
            />
          </svg>
          <span>SHUFFLING DECK...</span>
        </div>
      {/if}

      <!-- GPU-ACCELERATED HARDWARE FLIGHT LAYER -->
      {#each activeFlights as flight (flight.id)}
        <div
          class="pointer-events-none absolute z-50 flex flex-col items-center will-change-transform"
          style="--target-dx: {flight.dx}px; --target-dy: {flight.dy}px; --rot: {flight.rotation}deg;"
          class:fly-to-player={flight.type !== 'ExplodingKitten'}
          class:fly-into-deck={flight.type === 'ExplodingKitten'}
        >
          {#if flight.type === 'Defuse'}
            <PlayingCard
              type="Defuse"
              class="h-16 w-11 rounded-lg border-2 border-green-400 shadow-[0_10px_25px_rgba(74,222,128,0.9)] sm:h-20 sm:w-14"
            />
            <span
              class="mt-1 rounded-full border border-white bg-green-600 px-2 py-0.5 text-[8px] font-black text-white shadow sm:text-[9px]"
            >
              DEFUSE
            </span>
          {:else if flight.type === 'ExplodingKitten'}
            <PlayingCard
              type="ExplodingKitten"
              class="border-accent-red h-22 w-15 rotate-3 rounded-xl border-3 shadow-[0_0_30px_rgba(239,68,68,0.95)] sm:h-26 sm:w-18"
            />
            <span
              class="bg-accent-red mt-1 animate-pulse rounded-full border border-black px-2 py-0.5 text-[9px] font-black text-white shadow sm:text-[10px]"
            >
              BOM MASUK
            </span>
          {:else}
            <PlayingCard
              isBack={true}
              class="h-12 w-8 rounded border-2 border-white shadow-[0_8px_20px_rgba(0,0,0,0.6)] sm:h-15 sm:w-10"
            />
          {/if}
        </div>
      {/each}
    </div>

    <!-- Players Arranged Around the Table -->
    {#each players as p, idx (p.id)}
      {@const pos = getPlayerPosition(idx, players.length)}
      {@const pCards = dealtCardsMap[p.id]}

      <div
        class="absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
        style="top: {pos.y}%; left: {pos.x}%;"
      >
        <!-- Player Avatar -->
        <div class="relative">
          <Avatar
            player={p}
            class="h-14 w-14 border-[3px] border-white shadow-xl sm:h-16 sm:w-16"
          />

          <!-- Dealt Badges (Muncul saat kartu mendarat) -->
          {#if pCards?.defuse}
            <div
              class="border-brand-dark animate-in zoom-in absolute -top-2 -right-2 z-40 rounded-full border bg-green-500 p-1 text-white shadow duration-150"
              title="Memiliki Defuse"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                class="h-2.5 w-2.5"
              >
                <path
                  d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
                />
              </svg>
            </div>
          {/if}

          {#if pCards?.handCount > 0}
            <div
              class="bg-accent-yellow text-brand-dark border-brand-dark animate-in zoom-in absolute -right-1 -bottom-1 z-40 flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-black shadow duration-150"
            >
              {pCards.handCount + (pCards.defuse ? 1 : 0)}
            </div>
          {/if}
        </div>

        <!-- Player Name Tag -->
        <span
          class="border-brand-dark max-w-24 truncate rounded-md border px-2 py-0.5 text-[10px] font-black shadow sm:text-xs {idx ===
          0
            ? 'bg-accent-yellow text-brand-dark'
            : 'text-brand-dark bg-white/95'}"
        >
          {p.name}
          {idx === 0 ? '(Kamu)' : ''}
        </span>
      </div>
    {/each}
  </div>
</div>

<style>
  /* Hardware Accelerated Flight CSS Keyframes */
  @keyframes cardFlyOut {
    0% {
      transform: translate3d(0, 0, 0) scale(0.6) rotate(0deg);
      opacity: 0.8;
    }
    50% {
      transform: translate3d(
          calc(var(--target-dx) * 0.5),
          calc(var(--target-dy) * 0.5 - 20px),
          0
        )
        scale(1.15) rotate(calc(var(--rot) * 0.5));
      opacity: 1;
    }
    100% {
      transform: translate3d(var(--target-dx), var(--target-dy), 0) scale(0.9)
        rotate(var(--rot));
      opacity: 0.9;
    }
  }

  @keyframes bombFlyIn {
    0% {
      transform: translate3d(0, -120px, 0) scale(1.3) rotate(10deg);
      opacity: 0.4;
    }
    100% {
      transform: translate3d(0, 0, 0) scale(0.7) rotate(0deg);
      opacity: 1;
    }
  }

  .fly-to-player {
    animation: cardFlyOut 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  }

  .fly-into-deck {
    animation: bombFlyIn 0.45s cubic-bezier(0.25, 1, 0.5, 1) forwards;
  }
</style>
