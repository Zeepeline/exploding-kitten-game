<script lang="ts">
  import InterruptionWindow from '$lib/components/game/InterruptionWindow.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import { audio } from '$lib/utils/audio';

  let {
    isShuffling,
    selectedCards = $bindable(),
    selectedTargetId,
    needsTarget,
    onSelectMobileDetail,
    onDraw,
    onPlayCards
  }: {
    isShuffling: boolean;
    selectedCards: string[];
    selectedTargetId: string;
    needsTarget: boolean;
    onSelectMobileDetail?: (id: string) => void;
    onDraw: () => void;
    onPlayCards: () => void;
  } = $props();

  // Hitung probabilitas Exploding Kitten & Imploding Kitten di dek
  let bombCount = $derived(
    gameStore.state.deck.filter(
      (c) => c.type === 'ExplodingKitten' || c.type === 'ImplodingKitten'
    ).length
  );
  let totalDeck = $derived(gameStore.state.deck.length);
  let bombChance = $derived(
    totalDeck > 0 ? Math.round((bombCount / totalDeck) * 100) : 0
  );

  // Styling warna badge indikator bahaya
  let dangerStyle = $derived(
    bombChance >= 50
      ? {
          bg: 'bg-accent-red',
          text: 'text-white',
          border: 'border-brand-dark',
          shadow: 'shadow-[3px_3px_0px_var(--color-brand-dark)]',
          pulse: 'animate-pulse'
        }
      : bombChance >= 25
        ? {
            bg: 'bg-accent-yellow',
            text: 'text-brand-dark',
            border: 'border-brand-dark',
            shadow: 'shadow-[3px_3px_0px_var(--color-brand-dark)]',
            pulse: ''
          }
        : {
            bg: 'bg-white',
            text: 'text-brand-dark',
            border: 'border-brand-dark',
            shadow: 'shadow-[2px_2px_0px_var(--color-brand-dark)]',
            pulse: ''
          }
  );

  // Cek apakah kartu teratas di dek dalam kondisi Face-Up (misal Imploding Kitten yang terbuka)
  let topCardOfDeck = $derived(
    gameStore.state.deck.length > 0
      ? gameStore.state.deck[gameStore.state.deck.length - 1]
      : null
  );
</script>

<div
  class="pointer-events-none absolute top-[55%] left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-12 lg:flex-row-reverse lg:gap-16"
>
  <div class="flex flex-row items-center justify-center gap-12 lg:gap-24">
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    {#if gameStore.state.deck.length > 0}
      <div
        class="shadow-chunky-lg border-chunky relative flex h-40 w-28 rotate-[-15deg] flex-col items-center justify-center rounded-2xl transition-all duration-200 md:h-52 md:w-36 {gameStore
          .currentPlayer.id === gameStore.localPlayer.id
          ? 'bg-brand-red hover:shadow-chunky-xl pointer-events-auto cursor-pointer hover:-translate-y-1 active:translate-y-0.5 active:shadow-[4px_4px_0px_rgba(0,0,0,0.4)]'
          : 'pointer-events-auto cursor-not-allowed bg-[#a32222] opacity-80'} {isShuffling
          ? 'shuffling-deck'
          : ''}"
        onmouseenter={() =>
          gameStore.currentPlayer.id === gameStore.localPlayer.id &&
          audio.playHover()}
        onclick={() => {
          if (gameStore.currentPlayer.id === gameStore.localPlayer.id)
            audio.playDraw();
          onDraw();
        }}
        title="Ambil Kartu (Akhiri Giliran)"
      >
        {#if isShuffling}
          <div
            class="pointer-events-none absolute -inset-20 z-50 flex items-center justify-center overflow-visible"
          >
            <!-- Smoke puff 1 -->
            <div
              class="absolute h-40 w-40 animate-ping rounded-full bg-white/95 blur-xl"
              style="animation-duration: 0.4s;"
            ></div>
            <!-- Smoke puff 2 -->
            <div
              class="absolute h-56 w-56 animate-pulse rounded-full bg-gray-200/90 blur-2xl"
            ></div>
            <!-- Action lines / Spin -->
            <div
              class="absolute h-64 w-64 animate-spin rounded-full border-16 border-transparent border-t-white border-b-gray-300"
              style="animation-duration: 0.15s;"
            ></div>
            <!-- Action visual dust clouds -->
            <div
              class="absolute h-10 w-10 animate-bounce text-gray-300 opacity-90"
              style="transform: translate(-40px, -30px); animation-duration: 0.2s;"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                class="h-full w-full"
              >
                <path
                  d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                />
              </svg>
            </div>
            <div
              class="absolute h-12 w-12 animate-bounce text-white opacity-80"
              style="animation-delay: 0.1s; transform: translate(40px, 20px); animation-duration: 0.2s;"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                class="h-full w-full"
              >
                <path
                  d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                />
              </svg>
            </div>
          </div>
        {/if}

        <div
          class="border-brand-dark absolute inset-0 z-1 overflow-hidden rounded-2xl border-4 bg-white md:border-[6px]"
        >
          {#if topCardOfDeck?.isFaceUp}
            <!-- Kartu Imploding Kitten Menghadap ke Atas (Face-Up) -->
            <div class="relative h-full w-full">
              <PlayingCard
                type={topCardOfDeck.type}
                class="h-full w-full object-cover"
                alt={topCardOfDeck.name}
              />
              <div
                class="pointer-events-none absolute inset-0 animate-pulse bg-red-500/20"
              ></div>
              <div
                class="bg-brand-red absolute top-1 right-1 left-1 flex items-center justify-center gap-1 rounded border border-black py-0.5 text-center text-[9px] font-black text-white uppercase shadow md:text-[10px]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  class="h-3 w-3 text-amber-300"
                >
                  <path
                    d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"
                  />
                </svg>
                <span>AWAS BOM!</span>
              </div>
            </div>
          {:else}
            <img
              src="/cards/card_back.png"
              class="h-full w-full object-cover transition-transform hover:scale-105"
              alt="Deck"
            />
          {/if}
        </div>

        <!-- Bomb Chance Indicator (Samping Kiri Deck) -->
        <div
          class="absolute top-1/2 -left-12 z-20 flex -translate-y-1/2 flex-col items-center gap-0.5 rounded-2xl border-3 md:-left-16 {dangerStyle.border} {dangerStyle.bg} p-1.5 md:p-2 {dangerStyle.shadow} {dangerStyle.pulse} pointer-events-none transition-all select-none"
          title="Peluang menarik Bom ({bombCount} Bom dari {totalDeck} Kartu)"
        >
          <div class="flex items-center gap-0.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              class="h-3.5 w-3.5 {dangerStyle.text}"
            >
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
              />
            </svg>
            <span
              class="text-[9px] font-black tracking-tight uppercase md:text-[10px] {dangerStyle.text}"
            >
              Peluang
            </span>
          </div>
          <span
            class="text-base leading-none font-black md:text-xl {dangerStyle.text}"
          >
            {bombChance}%
          </span>
          <span
            class="text-[8px] font-bold opacity-80 md:text-[9px] {dangerStyle.text}"
          >
            {bombCount} Bom
          </span>
        </div>

        <span
          class="bg-accent-yellow text-brand-dark border-brand-dark absolute -top-3 -right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border-[3px] text-base font-extrabold md:-top-4 md:-right-4 md:h-9 md:w-9 md:text-lg"
          >{gameStore.state.deck.length}</span
        >
        <div
          class="text-brand-dark border-brand-dark absolute -bottom-7 left-1/2 z-20 -translate-x-1/2 -rotate-2 rounded-xl border-[3px] bg-white px-3 py-1 text-lg font-extrabold tracking-widest whitespace-nowrap md:-bottom-9 md:px-4 md:text-xl"
        >
          DRAW
        </div>
      </div>
    {:else}
      <!-- Empty draw pile slot -->
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="border-brand-dark/50 relative flex h-40 w-28 flex-col items-center justify-center rounded-2xl border-4 border-dashed bg-black/10 shadow-inner transition-all duration-200 md:h-52 md:w-36 md:border-[6px] {gameStore
          .currentPlayer.id === gameStore.localPlayer.id
          ? 'pointer-events-auto cursor-pointer hover:bg-black/20'
          : 'pointer-events-auto cursor-not-allowed opacity-50'}"
        onclick={() => {
          if (gameStore.currentPlayer.id === gameStore.localPlayer.id) {
            onDraw();
          }
        }}
        title="Akhiri Giliran (Dek Habis)"
      >
        <span
          class="text-brand-dark text-center text-sm leading-tight font-black opacity-50 md:text-base"
          >DEK HABIS<br /><br />Akhiri<br />Giliran</span
        >
      </div>
    {/if}

    <!-- Discard pile (Top card) -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="relative flex h-40 w-28 items-center justify-center md:h-52 md:w-36 {selectedCards.length >
      0
        ? 'pointer-events-auto cursor-pointer'
        : 'pointer-events-none'}"
      onclick={() => {
        if (selectedCards.length > 0) {
          if (needsTarget && !selectedTargetId) return;
          onPlayCards();
        }
      }}
    >
      {#if gameStore.state.discardPile.length > 0}
        {@const topCard =
          gameStore.state.discardPile[gameStore.state.discardPile.length - 1]}
        <PlayingCard
          type={topCard.type}
          class="border-brand-dark pointer-events-auto absolute h-40 w-28 rotate-15 cursor-pointer rounded-2xl border-4 shadow-[4px_4px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] md:h-52 md:w-36 {selectedCards.length >
          0
            ? 'ring-accent-green scale-105 ring-[6px] ring-offset-2 ring-offset-transparent'
            : ''}"
          alt={topCard.type}
          onclick={(e) => {
            if (selectedCards.length > 0) {
              e.stopPropagation();
              if (needsTarget && !selectedTargetId) return;
              onPlayCards();
            } else if (onSelectMobileDetail) {
              onSelectMobileDetail(topCard.id);
            }
          }}
        />
      {:else}
        <!-- If discard pile is empty but cards are selected, show a placeholder slot to click -->
        <div
          class="border-brand-dark/40 text-brand-dark/40 pointer-events-auto absolute inset-0 flex items-center justify-center rounded-2xl border-4 border-dashed bg-black/5 font-bold"
        >
          TAP BUANG
        </div>
      {/if}
    </div>
  </div>
  <InterruptionWindow />
</div>

<style>
  .shuffling-deck {
    animation: shuffle-shake 0.4s ease-in-out 2;
  }
  .shuffling-deck::before {
    content: '';
    position: absolute;
    inset: -6px; /* Match border size */
    background: white;
    background-image: url('/cards/card_back.png');
    background-size: cover;
    border-radius: inherit;
    border: 4px solid var(--color-brand-dark);
    z-index: -1;
    animation: shuffle-split-left 0.4s ease-in-out 2;
  }
  .shuffling-deck::after {
    content: '';
    position: absolute;
    inset: -6px;
    background: white;
    background-image: url('/cards/card_back.png');
    background-size: cover;
    border-radius: inherit;
    border: 4px solid var(--color-brand-dark);
    z-index: -2;
    animation: shuffle-split-right 0.4s ease-in-out 2;
  }
  @media (min-width: 768px) {
    .shuffling-deck::before,
    .shuffling-deck::after {
      border-width: 6px;
    }
  }

  @keyframes shuffle-shake {
    0%,
    100% {
      transform: rotate(-15deg);
    }
    50% {
      transform: rotate(-15deg) translateY(10px);
    }
  }
  @keyframes shuffle-split-left {
    0%,
    100% {
      transform: translateX(0) rotate(0);
    }
    50% {
      transform: translateX(-40px) rotate(-15deg) scale(0.9);
    }
  }
  @keyframes shuffle-split-right {
    0%,
    100% {
      transform: translateX(0) rotate(0);
    }
    50% {
      transform: translateX(40px) rotate(15deg) scale(0.9);
    }
  }
</style>
