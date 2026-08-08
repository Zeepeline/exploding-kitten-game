<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';

  let {
    player,
    class: customClass = 'w-10 h-10 border-2',
    imgClass = 'w-full h-full object-cover',
  }: {
    player: Player;
    class?: string;
    imgClass?: string;
  } = $props();

  function getAvatarSrc(p: Player) {
    if (!p.isBot) return '/avatars/bot_5.svg';
    
    // Fallback to bot 1 if gamestore isn't ready
    if (!gameStore?.state?.players) return '/avatars/bot_1.svg';
    
    const botIdx = gameStore.state.players.filter(x => x.isBot).findIndex(x => x.id === p.id);
    const indexToUse = botIdx >= 0 ? botIdx : 0;
    
    const avatars = [
      '/avatars/bot_1.svg',
      '/avatars/bot_2.svg',
      '/avatars/bot_3.svg',
      '/avatars/bot_4.svg',
      '/avatars/bot_5.svg',
      '/avatars/bot_6.svg',
      '/avatars/bot_7.svg',
      '/avatars/bot_8.svg',
      '/avatars/bot_9.svg',
      '/avatars/bot_10.svg'
    ];
    
    return avatars[indexToUse % avatars.length];
  }
</script>

<div class="{customClass} flex items-center justify-center rounded-full border-brand-dark overflow-hidden shadow-[2px_2px_0px_rgba(0,0,0,0.5)] bg-white">
  <img src={getAvatarSrc(player)} alt={player.name} class={imgClass} />
</div>
