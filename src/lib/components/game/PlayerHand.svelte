<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import type { Card } from '$lib/types/game';

  let { selectedCards = $bindable([]), onlongpress } = $props<{
    selectedCards: string[];
    onlongpress?: (cardId: string) => void;
  }>();

  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let isLongPress = false;

  function handlePointerDown(e: PointerEvent, cardId: string) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isLongPress = false;
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      isLongPress = true;
      if (onlongpress) onlongpress(cardId);
    }, 500);
  }

  function handlePointerUp() {
    if (holdTimer) clearTimeout(holdTimer);
  }

  function handleCardClick(cardId: string) {
    if (isLongPress) return;
    toggleCardSelection(cardId);
  }

  function toggleCardSelection(cardId: string) {
    if (selectedCards.includes(cardId)) {
      selectedCards = selectedCards.filter((id: string) => id !== cardId); // Unselect
      return;
    }

    const newCard = gameStore.localPlayer.hand.find(
      (c: Card) => c.id === cardId
    );
    if (!newCard) return;
    if (['ExplodingKitten', 'ImplodingKitten', 'Defuse'].includes(newCard.type))
      return;

    if (selectedCards.length === 0) {
      selectedCards = [cardId];
    } else {
      const selectedObjs = selectedCards
        .map((id: string) =>
          gameStore.localPlayer.hand.find((c: Card) => c.id === id)
        )
        .filter(Boolean) as Card[];

      // Cek apakah mode Matching (Pair / Triple)
      const firstCard = selectedObjs[0];
      const isMatching =
        firstCard &&
        (firstCard.type === newCard.type ||
          firstCard.type === 'FeralCat' ||
          newCard.type === 'FeralCat');

      const allSelectedSame =
        selectedObjs.length <= 2 &&
        selectedObjs.every(
          (c) =>
            c.type === firstCard.type ||
            c.type === 'FeralCat' ||
            firstCard.type === 'FeralCat'
        );

      if (allSelectedSame && isMatching && selectedCards.length < 3) {
        selectedCards = [...selectedCards, cardId];
        return;
      }

      // Cek apakah mode 5 Distinct Cards
      const typesInSelection = new Set(selectedObjs.map((c) => c.type));
      if (!typesInSelection.has(newCard.type) && selectedCards.length < 5) {
        selectedCards = [...selectedCards, cardId];
        return;
      }

      // Default: Reset ke kartu baru
      selectedCards = [cardId];
    }
  }

  let draggedCardId = $state<string | null>(null);

  function handleDragStart(e: DragEvent, cardId: string) {
    draggedCardId = cardId;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', cardId);
    }
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
  }

  function handleDrop(e: DragEvent, targetCardId: string) {
    e.preventDefault();
    if (!draggedCardId || draggedCardId === targetCardId) return;

    const hand = gameStore.localPlayer.hand;
    const fromIdx = hand.findIndex((c) => c.id === draggedCardId);
    const toIdx = hand.findIndex((c) => c.id === targetCardId);

    if (fromIdx !== -1 && toIdx !== -1) {
      const newHand = [...hand];
      const [movedCard] = newHand.splice(fromIdx, 1);
      newHand.splice(toIdx, 0, movedCard);

      gameStore.reorderHand(newHand.map((c) => c.id));
    }
    draggedCardId = null;
  }
</script>

<div
  class="hand-container pointer-events-none relative -mb-6 flex w-full justify-center md:-mb-10"
  style="perspective: 1000px;"
>
  {#each gameStore.localPlayer.hand as card, index (card.id)}
    {@const isSelected = selectedCards.includes(card.id)}
    {@const total = gameStore.localPlayer.hand.length}
    {@const offset = index - (total - 1) / 2}
    {@const rotation = offset * 4}
    {@const translateY = Math.abs(offset) * 2 + (isSelected ? -30 : 0)}

    <button
      draggable="true"
      class="player-card pointer-events-auto relative cursor-pointer transition-all duration-300 outline-none hover:-translate-y-6"
      style="
        margin-top: 20px;
        z-index: {isSelected ? 100 : index};
        transform: rotate({rotation}deg) translateY({translateY}px);
        margin-left: {index === 0 ? '0' : 'var(--card-overlap)'};
        opacity: {draggedCardId === card.id ? 0.5 : 1};
      "
      ondragstart={(e) => handleDragStart(e, card.id)}
      ondragover={handleDragOver}
      ondrop={(e) => handleDrop(e, card.id)}
      onclick={() => handleCardClick(card.id)}
      onpointerdown={(e) => handlePointerDown(e, card.id)}
      onpointerup={handlePointerUp}
      onpointercancel={handlePointerUp}
      oncontextmenu={(e) => {
        e.preventDefault();
        handlePointerUp();
      }}
    >
      <div class="relative w-full">
        <PlayingCard
          type={gameStore.localPlayer.isBlind && !card.isMarked
            ? undefined
            : card.type}
          isBack={gameStore.localPlayer.isBlind && !card.isMarked}
          class="w-full rounded-lg border-[3px] md:rounded-xl md:border-4 {isSelected
            ? 'border-accent-yellow shadow-[0_0_15px_rgba(252,211,77,0.8)]'
            : card.isMarked
              ? 'border-brand-red shadow-[0_0_20px_rgba(255,0,0,0.8)]'
              : 'border-brand-dark shadow-[2px_2px_0px_var(--color-brand-dark)] md:shadow-[4px_4px_0px_var(--color-brand-dark)]'} pointer-events-none transition-colors"
          alt={gameStore.localPlayer.isBlind && !card.isMarked
            ? 'Hidden Card'
            : card.type}
        />
        {#if card.isMarked}
          <div
            class="bg-brand-red absolute -top-3 -right-3 z-20 rotate-12 rounded-full border-2 border-white px-2 py-1 text-xs font-black text-white shadow-lg"
          >
            MARKED
          </div>
        {/if}
        {#if !(gameStore.localPlayer.isBlind && !card.isMarked) && !['Attack', 'Skip', 'Favor', 'Shuffle', 'SeeTheFuture', 'ExplodingKitten', 'ImplodingKitten', 'StreakingKitten', 'CurseOfTheCatButt', 'Mark', 'Defuse', 'Reverse', 'TargetedAttack', 'PersonalAttack', 'SuperSkip', 'DrawFromTheBottom', 'SwapTopAndBottom', 'Tacocat', 'FeralCat', 'RainbowRalphingCat', 'AlterTheFuture', 'Cattermelon', 'BeardCat', 'HairyPotatoCat'].includes(card.type)}
          <div
            class="border-brand-dark absolute right-1 bottom-2 left-1 rounded-md border-2 bg-white/90 px-1 py-0.5 shadow-[2px_2px_0px_rgba(0,0,0,1)]"
          >
            <span
              class="text-brand-dark block truncate text-center text-[10px] leading-tight font-extrabold md:text-xs"
              >{card.name}</span
            >
          </div>
        {/if}
      </div>
    </button>
  {/each}
</div>

<style>
  .hand-container {
    --card-width: 110px;
    --card-overlap: -50px;
    height: 160px;
  }
  @media (min-width: 768px) {
    .hand-container {
      --card-width: 150px;
      --card-overlap: -70px;
      height: 220px;
    }
  }
  .player-card {
    width: var(--card-width);
  }
</style>
