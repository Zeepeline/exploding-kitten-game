<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';
  import { getCardImage } from '$lib/utils/card';

  let {
    needsTarget = false,
    selectedTargetId = '',
    onSelectTarget
  } = $props<{
    needsTarget?: boolean;
    selectedTargetId?: string;
    onSelectTarget?: (id: string) => void;
  }>();

  // Avatar images for bots and player
  const botAvatars = [
    '/avatars/bot_1.svg',
    '/avatars/bot_2.svg',
    '/avatars/bot_3.svg',
    '/avatars/bot_4.svg',
    '/avatars/bot_5.svg',
    '/avatars/bot_6.svg',
    '/avatars/bot_7.svg',
    '/avatars/bot_8.svg',
    '/avatars/bot_9.svg',
    '/avatars/bot_10.svg',
  ];

  function getPlayerAvatar(player: Player): string {
    if (!player.isBot) return '/avatars/bot_5.svg';
    // Assign bot avatars based on their order among bots
    const botPlayers = gameStore.state.players.filter((p: Player) => p.isBot);
    const botIdx = botPlayers.findIndex((p: Player) => p.id === player.id);
    return botAvatars[botIdx % botAvatars.length];
  }

  // Compute opponent positions around the table
  let opponents = $derived(gameStore.state.players.filter((p: Player) => p.id !== gameStore.localPlayer.id));
</script>

{#each opponents as p, i (p.id)}
  {@const avatarSrc = getPlayerAvatar(p)}
  {@const centerIndex = (opponents.length - 1) / 2}
  {@const offset = i - centerIndex}
  {@const rotation = offset * 8}
  {@const translateY = Math.abs(offset) * 15}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div 
    class="flex flex-col items-center {p.isAlive ? '' : 'opacity-50 grayscale'} transition-all duration-500 relative {needsTarget && p.isAlive ? 'cursor-pointer hover:scale-105 active:scale-95' : ''}"
    style="transform: rotate({rotation}deg) translateY({translateY}px);"
    onclick={() => {
      if (needsTarget && p.isAlive && onSelectTarget) {
        onSelectTarget(p.id);
      }
    }}
  >
    <!-- Target Arrow Indicator -->
    {#if needsTarget && p.isAlive}
      <div class="absolute -top-10 z-50 flex flex-col items-center animate-bounce pointer-events-none">
        <span class="text-3xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">🎯</span>
      </div>
    {/if}
    
    <!-- Name badge (Top) -->
    <div class="mb-2 bg-white px-2.5 py-0.5 md:px-3 md:py-1 rounded-lg border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.3)] max-w-24 md:max-w-32 z-10 relative">
      {#if p.deployedBarkingKitten}
        <div class="absolute -top-3 -right-3 bg-brand-red text-white text-[10px] p-1 rounded-full border-[2px] border-brand-dark animate-bounce shadow-sm z-20" title="Barking Kitten Deployed!">
          🐶
        </div>
      {/if}
      <span class="font-extrabold text-brand-dark text-[10px] md:text-xs text-center block truncate leading-tight">
        {p.name}
      </span>
    </div>

    <!-- Avatar and Card Fan container -->
    <div class="relative w-20 h-20 md:w-26 md:h-26 flex items-center justify-center">
      <!-- Glowing Highlight for current turn -->
      {#if gameStore.currentPlayer.id === p.id}
        <div class="absolute inset-[-10px] md:inset-[-15px] bg-[#facc15] rounded-full blur-[10px] animate-glow-fade z-0 pointer-events-none"></div>
      {/if}
      
      <!-- Avatar circle -->
      <div class="w-20 h-20 md:w-26 md:h-26 rounded-full border-[3px] md:border-4 border-brand-dark shadow-[3px_3px_0px_rgba(0,0,0,0.5)] overflow-hidden bg-white z-10 relative {selectedTargetId === p.id ? 'ring-4 ring-accent-red ring-offset-2 ring-offset-transparent scale-105' : ''}">
        <img src={avatarSrc} alt={p.name} class="w-full h-full object-cover" />
      </div>
      
      {#if !p.isAlive}
        <div class="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center z-15">
          <span class="text-2xl md:text-3xl">💀</span>
        </div>
      {/if}

      <!-- Fanned card backs in front of avatar (z-20) -->
      {#if p.isAlive && p.hand.length > 0}
        <div class="absolute -bottom-3 left-1/2 -translate-x-1/2 w-28 h-10 md:w-36 md:h-14 z-20 flex justify-center pointer-events-none">
          {#each p.hand as card, cardIdx (card.id)}
            {@const totalCards = p.hand.length}
            {@const fanAngle = totalCards === 1 ? 0 : -25 + (50 / (totalCards - 1)) * cardIdx}
            {@const fanX = totalCards === 1 ? 0 : -15 + (30 / (totalCards - 1)) * cardIdx}
            <div 
              class="absolute bottom-0 w-6.5 h-9.5 md:w-9 md:h-13 border-[1.5px] border-brand-dark rounded-[3px] shadow-[1px_1px_0px_rgba(0,0,0,0.4)] transition-all overflow-hidden {card.isMarked ? 'z-50 -translate-y-6 scale-150 border-brand-red shadow-lg' : 'z-10'}"
              style="transform: translateX(-50%) translateX({fanX}px) rotate({fanAngle}deg); transform-origin: bottom center;"
            >
              {#if card.isMarked}
                <img src={getCardImage(card.type)} class="w-full h-full object-cover rounded-[1px]" alt={card.type} />
                <div class="absolute -top-2 -right-2 bg-brand-red text-white text-[5px] md:text-[6px] font-black px-1 rounded-full border border-white rotate-12">MARKED</div>
              {:else}
                <img src="/cards/card_back.png" class="w-full h-full object-cover" alt="Card Back" />
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <!-- Hand size badge (bottom right) -->
      {#if p.isAlive}
        <div class="absolute -bottom-1 -right-1 md:-bottom-1.5 md:-right-1.5 bg-accent-yellow text-brand-dark w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full font-extrabold text-xs md:text-sm border-2 border-brand-dark z-30 shadow-[1px_1px_0px_rgba(0,0,0,0.3)]">
          {p.hand.length}
        </div>
      {/if}
    </div>
  </div>
{/each}
<style>
  @keyframes glow-fade {
    0%, 100% {
      opacity: 0.5;
      transform: scale(0.95);
    }
    50% {
      opacity: 0.9;
      transform: scale(1.05);
    }
  }
  .animate-glow-fade {
    animation: glow-fade 4s ease-in-out infinite;
  }
</style>
