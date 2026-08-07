<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';
  import { getCardImage } from '$lib/utils/card';

  // Avatar images for bots and player
  const botAvatars = [
    '/avatars/bot_1.png',
    '/avatars/bot_2.png',
    '/avatars/bot_3.png',
    '/avatars/bot_4.png',
  ];

  function getPlayerAvatar(player: Player): string {
    if (!player.isBot) return '/avatars/player.png';
    // Assign bot avatars based on their order among bots
    const botPlayers = gameStore.state.players.filter((p: Player) => p.isBot);
    const botIdx = botPlayers.findIndex((p: Player) => p.id === player.id);
    return botAvatars[botIdx % botAvatars.length];
  }

  // Compute opponent positions around the table
  let opponents = $derived(gameStore.state.players.filter((p: Player) => p.id !== gameStore.localPlayer.id));
</script>

{#each opponents as p (p.id)}
  {@const avatarSrc = getPlayerAvatar(p)}
  <div class="flex flex-col items-center {p.isAlive ? '' : 'opacity-50 grayscale'} transition-all duration-500">
    <!-- Fanned card backs behind avatar -->
    {#if p.isAlive && p.hand.length > 0}
      <div class="relative w-24 h-10 md:w-32 md:h-14 -mb-2 md:-mb-3 z-0">
        {#each p.hand as card, cardIdx (card.id)}
          {@const totalCards = p.hand.length}
          {@const fanAngle = totalCards === 1 ? 0 : -30 + (60 / (totalCards - 1)) * cardIdx}
          {@const fanX = totalCards === 1 ? 0 : -20 + (40 / (totalCards - 1)) * cardIdx}
          <div 
            class="absolute left-1/2 bottom-0 w-5 h-8 md:w-7 md:h-10 border-[1.5px] border-brand-dark rounded-sm shadow-[1px_1px_0px_rgba(0,0,0,0.4)] transition-all {card.isMarked ? 'z-50 -translate-y-6 scale-150 border-brand-red shadow-lg' : 'bg-brand-red z-0'}"
            style="transform: translateX(-50%) translateX({fanX}px) rotate({fanAngle}deg); transform-origin: bottom center;"
          >
            {#if card.isMarked}
              <img src={getCardImage(card.type)} class="w-full h-full object-cover rounded-[1px]" alt={card.type} />
              <div class="absolute -top-2 -right-2 bg-brand-red text-white text-[5px] md:text-[6px] font-black px-1 rounded-full border border-white rotate-12">MARKED</div>
            {:else}
              <div class="w-full h-full rounded-sm flex items-center justify-center" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 6px);">
                <span class="text-[4px] md:text-[5px] text-white font-bold">EK</span>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}

    <!-- Avatar circle -->
    <div class="relative z-10 {gameStore.currentPlayer.id === p.id ? 'ring-[3px] md:ring-4 ring-accent-yellow ring-offset-2 ring-offset-transparent' : ''} rounded-full transition-all">
      <div class="w-14 h-14 md:w-18 md:h-18 rounded-full border-[3px] md:border-4 border-brand-dark shadow-[3px_3px_0px_rgba(0,0,0,0.5)] overflow-hidden bg-white">
        <img src={avatarSrc} alt={p.name} class="w-full h-full object-cover" />
      </div>
      {#if !p.isAlive}
        <div class="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
          <span class="text-2xl md:text-3xl">💀</span>
        </div>
      {/if}
      {#if p.isAlive}
        <div class="absolute -bottom-1 -right-1 md:-bottom-1.5 md:-right-1.5 bg-accent-yellow text-brand-dark w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full font-extrabold text-xs md:text-sm border-2 border-brand-dark z-20 shadow-[1px_1px_0px_rgba(0,0,0,0.3)]">
          {p.hand.length}
        </div>
      {/if}
    </div>

    <!-- Name badge -->
    <div class="mt-1 bg-white px-2.5 py-0.5 md:px-3 md:py-1 rounded-lg border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.3)] max-w-24 md:max-w-32 z-10">
      <span class="font-extrabold text-brand-dark text-[10px] md:text-xs text-center block truncate leading-tight">
        {p.name}
      </span>
    </div>
  </div>
{/each}
