<script lang="ts">
  import Avatar from '$lib/components/ui/Avatar.svelte';
  import Button from '$lib/components/ui/Button.svelte';
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Player } from '$lib/types/game';
  import { audio } from '$lib/utils/audio';

  let newPlayerName = $state('');

  let humanCount = $derived(
    gameStore.state.players.filter((p: Player) => !p.isBot).length
  );
  let botCount = $derived(
    gameStore.state.players.filter((p: Player) => p.isBot).length
  );
  let isSolo = $derived(gameStore.state.gameMode === 'solo');
  let isOnline = $derived(gameStore.state.gameMode === 'online');

  // For online, local player can only add themselves once
  let hasJoinedOnline = $derived(
    isOnline &&
      gameStore.state.players.some(
        (p: Player) => p.id === gameStore.localPlayerId
      )
  );
  let canAddHuman = $derived(
    gameStore.state.players.length < 5 &&
      (!isSolo || humanCount === 0) &&
      !hasJoinedOnline
  );

  $effect(() => {
    if (isSolo && gameStore.state.players.length === 0) {
      gameStore.addPlayer('Kamu', false);
      gameStore.addPlayer('Bot 1', true);
      gameStore.addPlayer('Bot 2', true);
    }
  });

  function handleAddPlayer() {
    if (newPlayerName.trim()) {
      audio.playHover();
      gameStore.addPlayer(newPlayerName.trim(), false);
      newPlayerName = '';
    }
  }

  function handleAddBot() {
    audio.playHover();
    const count =
      gameStore.state.players.filter((p: Player) => p.isBot).length + 1;
    gameStore.addPlayer(`Bot ${count}`, true);
  }

  function handleRemovePlayer(playerId: string) {
    audio.playHover();
    gameStore.removePlayer(playerId);
  }

  // Preset jumlah bot khusus Solo Mode (target total bot: 1, 2, 3, 4)
  function setSoloBotPreset(targetBots: number) {
    audio.playHover();
    const human = gameStore.state.players.find((p) => !p.isBot);
    const humanName = human ? human.name : 'Kamu';

    gameStore.state.players = [
      {
        id: human ? human.id : Math.random().toString(36).substring(2, 9),
        name: humanName,
        hand: [],
        isAlive: true,
        isBot: false
      }
    ];

    for (let i = 1; i <= targetBots; i++) {
      gameStore.addPlayer(`Bot ${i}`, true);
    }
  }

  function handleStartGame() {
    try {
      audio.playHover();
      gameStore.startGame();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function goBack() {
    audio.playHover();
    gameStore.state.status = 'menu';
    gameStore.state.players = [];
  }
</script>

<div class="flex min-h-dvh items-center justify-center p-4 sm:p-8">
  <div
    class="bg-brand-offwhite border-chunky-lg shadow-chunky-xl relative w-full max-w-200 rounded-3xl p-6 text-center sm:p-12"
    style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 20px 20px;"
  >
    <!-- Back button top left inside the card -->
    <button
      class="border-brand-dark text-brand-dark hover:bg-brand-offwhite fixed top-6 left-6 z-50 rounded-xl border-[3px] bg-white px-3 py-1.5 text-xs font-black shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none sm:top-6 sm:left-6 sm:px-4 sm:py-2 sm:text-sm md:text-base"
      onclick={goBack}
    >
      ← Kembali
    </button>

    <!-- Header / Title -->
    <div class="relative mt-6 mb-6 text-center sm:mt-0 sm:mb-10">
      <h1
        class="mb-3 inline-block -rotate-2 text-3xl leading-none font-black tracking-tighter uppercase sm:text-5xl md:text-6xl"
        style="-webkit-text-stroke: 3px #1c1c1c; paint-order: stroke fill; filter: drop-shadow(4px 4px 0px rgba(0,0,0,1));"
      >
        <span class="text-brand-red">EXPLODING</span><br />
        <span class="text-white">KITTENS</span>
      </h1>
      <br />
      <p
        class="text-brand-dark border-brand-dark inline-block rotate-2 rounded-xl border-[3px] bg-white px-4 py-1.5 text-sm font-bold shadow-[3px_3px_0px_var(--color-brand-dark)] sm:py-2 sm:text-lg md:text-xl"
      >
        {isSolo
          ? 'Mode Solo (Lawan Bot)'
          : isOnline
            ? `Mode Online (Room: ${gameStore.roomId})`
            : 'Mode Hotseat'}
      </p>
    </div>

    <!-- Mode Solo: Game Pace & Deck Type Selection -->
    {#if isSolo}
      <div class="mb-6 flex flex-col items-center gap-3">
        <!-- Pilihan Mode Permainan (Quick Match vs Standard) -->
        <div class="flex w-full flex-col items-center gap-1.5">
          <span
            class="text-brand-dark/80 text-xs font-black tracking-wide uppercase sm:text-sm"
          >
            Tipe Permainan:
          </span>
          <div class="grid w-full max-w-md grid-cols-2 gap-2 sm:gap-4">
            <button
              type="button"
              class="border-brand-dark cursor-pointer rounded-2xl border-3 p-3 text-center shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all active:translate-y-0.5 active:shadow-none {gameStore
                .state.deckType === 'quick'
                ? 'bg-accent-yellow ring-brand-dark scale-102 ring-3'
                : 'bg-white opacity-80 hover:bg-yellow-50/60'}"
              onclick={() => {
                audio.playHover();
                gameStore.state.deckType = 'quick';
              }}
            >
              <div
                class="text-brand-dark flex items-center justify-center gap-1.5 text-sm font-black sm:text-base"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  class="h-4 w-4 text-amber-600 sm:h-5 sm:w-5"
                >
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                <span>Quick Game</span>
              </div>
              <p
                class="text-brand-gray mt-0.5 text-[11px] font-bold sm:text-xs"
              >
                ~20 Kartu (Duel Cepat 2-3 Menit)
              </p>
            </button>

            <button
              type="button"
              class="border-brand-dark cursor-pointer rounded-2xl border-3 p-3 text-center shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all active:translate-y-0.5 active:shadow-none {gameStore
                .state.deckType !== 'quick'
                ? 'bg-accent-yellow ring-brand-dark scale-102 ring-3'
                : 'bg-white opacity-80 hover:bg-yellow-50/60'}"
              onclick={() => {
                audio.playHover();
                gameStore.state.deckType = 'standard';
              }}
            >
              <div
                class="text-brand-dark flex items-center justify-center gap-1.5 text-sm font-black sm:text-base"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="text-brand-dark h-4 w-4 sm:h-5 sm:w-5"
                >
                  <rect width="14" height="18" x="5" y="3" rx="2" />
                  <path d="M9 7h6" />
                  <path d="M9 12h6" />
                  <path d="M9 17h4" />
                </svg>
                <span>Standard Game</span>
              </div>
              <p
                class="text-brand-gray mt-0.5 text-[11px] font-bold sm:text-xs"
              >
                ~42 Kartu (Taktikal & Lengkap)
              </p>
            </button>
          </div>
        </div>

        <!-- Mode Solo: Quick Bot Preset Selection -->
        <div class="mt-2 flex flex-col items-center gap-1.5">
          <span
            class="text-brand-dark/80 text-xs font-black tracking-wide uppercase sm:text-sm"
          >
            Pilih Jumlah Lawan Bot:
          </span>
          <div
            class="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          >
            {#each [1, 2, 3, 4] as count (count)}
              <button
                type="button"
                class="border-brand-dark rounded-xl border-3 px-3 py-1.5 text-xs font-black shadow-[2px_2px_0px_var(--color-brand-dark)] transition-all active:translate-y-0.5 active:shadow-none sm:px-4 sm:py-2 sm:text-sm {botCount ===
                count
                  ? 'bg-accent-yellow scale-105 shadow-[4px_4px_0px_var(--color-brand-dark)]'
                  : 'bg-white hover:bg-yellow-50'}"
                onclick={() => setSoloBotPreset(count)}
              >
                1 vs {count}
                {count === 1
                  ? '(Duel)'
                  : count === 3
                    ? '(Standar)'
                    : count === 4
                      ? '(Chaos)'
                      : ''}
              </button>
            {/each}
          </div>
        </div>
      </div>
    {/if}

    <!-- Player List Container -->
    <div
      class="border-chunky shadow-chunky mb-6 rounded-2xl bg-white p-4 text-left sm:mb-8 sm:p-6"
    >
      <div
        class="border-brand-dark mb-4 flex items-center justify-between border-b-4 border-dashed pb-2"
      >
        <h2
          class="text-brand-dark m-0 text-lg font-extrabold uppercase sm:text-2xl"
        >
          Pemain ({gameStore.state.players.length}/5)
        </h2>
        <span class="text-xs font-bold text-gray-500 sm:text-sm">
          {gameStore.state.players.length < 2 ? 'Min. 2 Pemain' : 'Siap Main'}
        </span>
      </div>

      <div class="flex flex-wrap gap-2.5 sm:gap-4">
        {#if gameStore.state.players.length === 0}
          <div
            class="text-brand-gray w-full p-4 text-center text-sm font-semibold italic"
          >
            Belum ada pemain. Tambahkan minimal 2 pemain.
          </div>
        {:else}
          {#each gameStore.state.players as player (player.id)}
            <div
              class="border-brand-dark group relative flex items-center gap-2.5 rounded-xl border-[3px] px-3 py-1.5 text-white shadow-[3px_3px_0px_rgba(0,0,0,0.3)] transition-transform hover:scale-105 sm:gap-3 sm:px-4 sm:py-2 {player.isBot
                ? 'bg-[#5CB030]'
                : 'bg-brand-red'}"
            >
              <Avatar {player} class="h-8 w-8 border-2 sm:h-10 sm:w-10" />
              <span class="text-sm font-bold sm:text-lg">
                {player.name}
                {player.isBot ? '(Bot)' : ''}
              </span>

              <!-- Remove player button (can remove bots or extra players) -->
              {#if !isOnline && (player.isBot || gameStore.state.players.length > 1)}
                <button
                  type="button"
                  class="border-brand-dark text-brand-dark hover:bg-accent-red ml-1 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-white text-xs font-black transition-transform hover:scale-115 hover:text-white sm:h-6 sm:w-6"
                  title="Hapus Pemain"
                  onclick={() => handleRemovePlayer(player.id)}
                >
                  ✕
                </button>
              {/if}
            </div>
          {/each}
        {/if}
      </div>
    </div>

    <!-- Action & Inputs -->
    <div class="flex flex-col gap-4 sm:gap-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:gap-4">
        {#if canAddHuman}
          <input
            type="text"
            bind:value={newPlayerName}
            placeholder="Nama Pemain..."
            class="border-chunky text-brand-dark focus:shadow-chunky flex-1 rounded-xl bg-white p-3 text-base font-bold transition-all focus:scale-[1.02] focus:outline-none sm:p-4 sm:text-lg"
            onkeydown={(e) => e.key === 'Enter' && handleAddPlayer()}
          />
          <Button
            variant="green"
            fullWidth={false}
            disabled={!newPlayerName.trim()}
            onclick={handleAddPlayer}
          >
            + Tambah
          </Button>
        {/if}
        {#if !isOnline && gameStore.state.players.length < 5}
          <Button
            variant="white"
            fullWidth={false}
            class={canAddHuman ? '' : 'bg-accent-yellow! flex-1'}
            onclick={handleAddBot}
          >
            + Tambah Bot
          </Button>
        {/if}
      </div>

      <Button
        variant="red"
        size="lg"
        disabled={gameStore.state.players.length < 2}
        onclick={handleStartGame}
      >
        START GAME
      </Button>
    </div>
  </div>
</div>
