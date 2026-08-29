<script lang="ts">
  import Avatar from '$lib/components/ui/Avatar.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';

  let {
    needsTarget = false,
    selectedTargetId = '',
    onSelectTarget
  } = $props<{
    needsTarget?: boolean;
    selectedTargetId?: string;
    onSelectTarget?: (id: string) => void;
  }>();

  // Compute opponent positions around the table
  let opponents = $derived(
    gameStore.state.players.filter(
      (p: Player) => p.id !== gameStore.localPlayer.id
    )
  );
</script>

{#each opponents as p, i (p.id)}
  {@const centerIndex = (opponents.length - 1) / 2}
  {@const offset = i - centerIndex}
  {@const rotation = offset * 8}
  {@const translateY = Math.abs(offset) * 15}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="flex flex-col items-center {p.isAlive
      ? ''
      : 'opacity-50 grayscale'} relative transition-all duration-500 {needsTarget &&
    p.isAlive
      ? 'cursor-pointer hover:scale-105 active:scale-95'
      : ''}"
    style="transform: rotate({rotation}deg) translateY({translateY}px);"
    onclick={() => {
      if (needsTarget && p.isAlive && onSelectTarget) {
        onSelectTarget(p.id);
      }
    }}
  >
    <!-- Target Arrow Indicator -->
    {#if needsTarget && p.isAlive}
      <div
        class="pointer-events-none absolute -top-10 z-50 flex animate-bounce flex-col items-center"
      >
        <span class="text-3xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] filter"
          >🎯</span
        >
      </div>
    {/if}

    <!-- Name badge (Top) -->
    <div
      class="border-brand-dark relative z-10 mb-2 max-w-24 rounded-lg border-2 bg-white px-2.5 py-0.5 shadow-[2px_2px_0px_rgba(0,0,0,0.3)] md:max-w-32 md:px-3 md:py-1"
    >
      {#if p.deployedBarkingKitten}
        <div
          class="bg-brand-red border-brand-dark absolute -top-3 -right-3 z-20 animate-bounce rounded-full border-2 p-1 text-[10px] text-white shadow-sm"
          title="Barking Kitten Deployed!"
        >
          🐶
        </div>
      {/if}
      <span
        class="text-brand-dark block truncate text-center text-[10px] leading-tight font-extrabold md:text-xs"
      >
        {p.name}
      </span>
    </div>

    <!-- Avatar and Card Fan container -->
    <div
      class="relative flex h-20 w-20 items-center justify-center md:h-26 md:w-26"
    >
      <!-- Clean Highlight for current turn -->
      {#if gameStore.currentPlayer.id === p.id}
        <div
          class="border-accent-yellow/80 pointer-events-none absolute -inset-1.5 animate-pulse rounded-full border-2 md:-inset-2"
        ></div>
        <div
          class="bg-accent-yellow/20 pointer-events-none absolute -inset-1 rounded-full blur-xs"
        ></div>
      {/if}

      <!-- Avatar circle -->
      <Avatar
        player={p}
        class="h-20 w-20 border-[3px] md:h-26 md:w-26 md:border-4 {selectedTargetId ===
        p.id
          ? 'ring-accent-red scale-105 ring-4 ring-offset-2 ring-offset-transparent'
          : ''}"
      />

      <!-- Sisa Giliran / Kartu yang Harus Diambil (Efek Attack / Multi-turn) -->
      {#if gameStore.currentPlayer.id === p.id && gameStore.state.currentTurnRemaining > 1}
        <div
          class="bg-brand-red border-brand-dark absolute -top-3 -left-3 z-30 flex animate-bounce items-center gap-1 rounded-full border-2 px-2 py-0.5 text-white shadow-[2px_2px_0px_var(--color-brand-dark)]"
          title="Pemain ini terkena Attack! Harus mengambil {gameStore.state
            .currentTurnRemaining} kartu / giliran"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="h-3 w-3 text-white"
          >
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            />
          </svg>
          <span class="text-[10px] font-black md:text-xs">
            {gameStore.state.currentTurnRemaining}x
          </span>
        </div>
      {/if}

      {#if p.activeEmote}
        <div
          class="animate-in fade-in zoom-in slide-in-from-bottom-2 pointer-events-none absolute -top-8 -right-8 z-50 duration-300 md:-top-12 md:-right-12"
        >
          <div
            class="border-brand-dark rounded-2xl rounded-bl-sm border-[3px] bg-white px-2 py-1 shadow-[2px_2px_0px_var(--color-brand-dark)] md:px-3 md:py-1.5 md:shadow-[3px_3px_0px_var(--color-brand-dark)]"
          >
            <span
              class="text-brand-dark text-xs font-black whitespace-nowrap md:text-sm"
              >{p.activeEmote.text}</span
            >
          </div>
        </div>
      {/if}

      {#if !p.isAlive}
        <div
          class="absolute inset-0 z-15 flex items-center justify-center rounded-full bg-black/50"
        >
          <span class="text-2xl md:text-3xl">💀</span>
        </div>
      {/if}

      <!-- Fanned card backs in front of avatar (z-20) -->
      {#if p.isAlive && p.hand.length > 0}
        <div
          class="pointer-events-none absolute -bottom-3 left-1/2 z-20 flex h-10 w-28 -translate-x-1/2 justify-center md:h-14 md:w-36"
        >
          {#each p.hand as card, cardIdx (card.id)}
            {@const totalCards = p.hand.length}
            {@const fanAngle =
              totalCards === 1 ? 0 : -25 + (50 / (totalCards - 1)) * cardIdx}
            {@const fanX =
              totalCards === 1 ? 0 : -15 + (30 / (totalCards - 1)) * cardIdx}
            <div
              class="border-brand-dark absolute bottom-0 h-9.5 w-6.5 overflow-hidden rounded-[3px] border-[1.5px] shadow-[1px_1px_0px_rgba(0,0,0,0.4)] transition-all md:h-13 md:w-9 {card.isMarked
                ? 'border-brand-red z-50 -translate-y-6 scale-150 shadow-lg'
                : 'z-10'}"
              style="transform: translateX(-50%) translateX({fanX}px) rotate({fanAngle}deg); transform-origin: bottom center;"
            >
              {#if card.isMarked}
                <PlayingCard
                  type={card.type}
                  class="h-full w-full rounded-[1px] object-cover"
                  alt={card.type}
                />
                <div
                  class="bg-brand-red absolute -top-2 -right-2 rotate-12 rounded-full border border-white px-1 text-[5px] font-black text-white md:text-[6px]"
                >
                  MARKED
                </div>
              {:else}
                <PlayingCard
                  isBack={true}
                  class="h-full w-full object-cover"
                  alt="Card Back"
                />
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <!-- Hand size badge (bottom right) -->
      {#if p.isAlive}
        <div
          class="bg-accent-yellow text-brand-dark border-brand-dark absolute -right-1 -bottom-1 z-30 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-[1px_1px_0px_rgba(0,0,0,0.3)] md:-right-1.5 md:-bottom-1.5 md:h-7 md:w-7 md:text-sm"
        >
          {p.hand.length}
        </div>
      {/if}
    </div>
  </div>
{/each}
