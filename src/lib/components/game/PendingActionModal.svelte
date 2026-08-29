<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Card } from '$lib/types/game';
  import Button from '$lib/components/ui/Button.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import Avatar from '$lib/components/ui/Avatar.svelte';

  let alteredCards = $state<Card[]>([]);

  $effect(() => {
    if (
      gameStore.state.pendingAction?.type === 'AlterTheFuture' &&
      alteredCards.length === 0
    ) {
      alteredCards = [...gameStore.state.pendingAction.cards];
    }
  });

  function swapAltered(i: number, j: number) {
    const temp = alteredCards[i];
    alteredCards[i] = alteredCards[j];
    alteredCards[j] = temp;
  }

  function submitAlterTheFuture() {
    gameStore.resolvePendingAction({ reorderedCards: alteredCards });
    alteredCards = [];
  }

  function dismissSeeTheFuture() {
    gameStore.resolvePendingAction();
  }

  let selectedGarbageCard = $state<string | null>(null);

  function submitGarbageCard() {
    if (!selectedGarbageCard) return;
    gameStore.resolvePendingAction({ garbageCardId: selectedGarbageCard });
    selectedGarbageCard = null;
  }
  // Defuse / Imploding Kitten placement slider state
  // 0 = Paling Bawah (index 0), max = Paling Atas (index deck.length)
  let insertPosition = $state<number>(0);

  $effect(() => {
    if (
      gameStore.state.pendingAction?.type === 'Defuse' ||
      gameStore.state.pendingAction?.type === 'PlaceImplodingKitten'
    ) {
      // Default ke paling atas (strategi paling umum)
      insertPosition = gameStore.state.deck.length;
    }
  });

  function getPlacementLabel(pos: number, deckLen: number) {
    if (pos === deckLen) return 'Paling Atas (Urutan ke-1 yang akan diambil)';
    if (pos === 0) return 'Paling Bawah (Paling Aman)';
    const fromTop = deckLen - pos + 1;
    return `Kartu ke-${fromTop} dari atas (${pos} kartu di bawahnya)`;
  }
</script>

{#if gameStore.state.pendingAction?.type === 'Defuse' && 'playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id}
  {@const deckLen = gameStore.state.deck.length}
  <Modal
    backdropClass="bg-black/90"
    zIndex="z-120"
    class="w-full max-w-xl p-6 text-center md:p-8"
  >
    <div class="flex flex-col items-center">
      <span
        class="bg-accent-green text-brand-dark border-brand-dark -rotate-2 rounded-full border-[3px] px-3.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0px_var(--color-brand-dark)]"
      >
        Bom Berhasil Dijinakkan! 🛡️
      </span>

      <h1
        class="text-brand-dark mt-3 text-3xl font-black tracking-tight uppercase md:text-4xl"
      >
        Tanam Exploding Kitten
      </h1>

      <p class="text-brand-gray mt-1 mb-6 text-xs font-bold md:text-sm">
        Geser slider untuk menentukan kedalaman kartu di dalam dek secara
        rahasia:
      </p>

      <!-- Visual Deck Placement Preview -->
      <div
        class="border-brand-dark mb-6 w-full rounded-2xl border-3 bg-amber-50 p-4 shadow-[3px_3px_0px_var(--color-brand-dark)]"
      >
        <div
          class="text-brand-dark mb-2 text-xs font-black tracking-wider uppercase"
        >
          Posisi Penanaman:
        </div>
        <div class="text-brand-red text-base font-black md:text-lg">
          {getPlacementLabel(insertPosition, deckLen)}
        </div>
      </div>

      <!-- Interactive Slider -->
      <div class="mb-6 w-full px-2">
        <div
          class="text-brand-dark mb-2 flex justify-between text-xs font-black"
        >
          <span class="border-brand-dark rounded border bg-white px-2 py-0.5"
            >Bawah (#1)</span
          >
          <span
            class="bg-accent-yellow border-brand-dark rounded border px-2 py-0.5"
            >Atas (#{deckLen + 1})</span
          >
        </div>

        <input
          type="range"
          min="0"
          max={deckLen}
          step="1"
          bind:value={insertPosition}
          class="accent-brand-red border-brand-dark h-4 w-full cursor-pointer appearance-none rounded-lg border-2 bg-gray-200"
        />
      </div>

      <!-- Quick Preset Buttons -->
      <div class="mb-6 grid w-full grid-cols-3 gap-2">
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition ===
          deckLen
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = deckLen)}
        >
          🔝 Paling Atas
        </button>
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition >
            0 && insertPosition < deckLen
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = Math.floor(deckLen / 2))}
        >
          🎲 Tengah Dek
        </button>
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition ===
          0
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = 0)}
        >
          🔻 Paling Bawah
        </button>
      </div>

      <!-- Confirm Button -->
      <Button
        variant="green"
        size="lg"
        class="w-full"
        onclick={() => gameStore.resolveDefuse(insertPosition)}
      >
        MASUKKAN KARTU KE DEK 💣
      </Button>
    </div>
  </Modal>
{/if}

{#if gameStore.state.pendingAction?.type === 'PlaceImplodingKitten' && 'playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id}
  {@const deckLen = gameStore.state.deck.length}
  <Modal
    backdropClass="bg-black/90"
    zIndex="z-120"
    class="w-full max-w-xl p-6 text-center md:p-8"
  >
    <div class="flex flex-col items-center">
      <span
        class="bg-brand-red border-brand-dark -rotate-2 rounded-full border-[3px] px-3.5 py-1 text-xs font-black text-white uppercase shadow-[2px_2px_0px_var(--color-brand-dark)]"
      >
        Imploding Kitten! 🌀
      </span>

      <h1
        class="text-brand-dark mt-3 text-3xl font-black tracking-tight uppercase md:text-4xl"
      >
        Tanam Imploding Kitten (Terbuka)
      </h1>

      <p class="text-brand-gray mt-1 mb-6 text-xs font-bold md:text-sm">
        Kartu ini akan dimasukkan menghadap ke atas (Face-Up) ke dalam dek:
      </p>

      <!-- Visual Deck Placement Preview -->
      <div
        class="border-brand-dark mb-6 w-full rounded-2xl border-3 bg-red-50 p-4 shadow-[3px_3px_0px_var(--color-brand-dark)]"
      >
        <div
          class="text-brand-dark mb-2 text-xs font-black tracking-wider uppercase"
        >
          Posisi Penanaman:
        </div>
        <div class="text-brand-red text-base font-black md:text-lg">
          {getPlacementLabel(insertPosition, deckLen)}
        </div>
      </div>

      <!-- Interactive Slider -->
      <div class="mb-6 w-full px-2">
        <div
          class="text-brand-dark mb-2 flex justify-between text-xs font-black"
        >
          <span class="border-brand-dark rounded border bg-white px-2 py-0.5"
            >Bawah (#1)</span
          >
          <span
            class="bg-accent-yellow border-brand-dark rounded border px-2 py-0.5"
            >Atas (#{deckLen + 1})</span
          >
        </div>

        <input
          type="range"
          min="0"
          max={deckLen}
          step="1"
          bind:value={insertPosition}
          class="accent-brand-red border-brand-dark h-4 w-full cursor-pointer appearance-none rounded-lg border-2 bg-gray-200"
        />
      </div>

      <!-- Quick Preset Buttons -->
      <div class="mb-6 grid w-full grid-cols-3 gap-2">
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition ===
          deckLen
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = deckLen)}
        >
          🔝 Paling Atas
        </button>
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition >
            0 && insertPosition < deckLen
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = Math.floor(deckLen / 2))}
        >
          🎲 Tengah Dek
        </button>
        <button
          type="button"
          class="border-brand-dark cursor-pointer rounded-xl border-2 bg-white px-1 py-2 text-[11px] font-black shadow-[2px_2px_0px_var(--color-brand-dark)] hover:bg-gray-100 active:translate-y-0.5 active:shadow-none {insertPosition ===
          0
            ? 'bg-accent-yellow ring-brand-dark ring-2'
            : ''}"
          onclick={() => (insertPosition = 0)}
        >
          🔻 Paling Bawah
        </button>
      </div>

      <!-- Confirm Button -->
      <Button
        variant="red"
        size="lg"
        class="w-full"
        onclick={() => gameStore.resolveDefuse(insertPosition)}
      >
        MASUKKAN SECARA TERBUKA 🌀
      </Button>
    </div>
  </Modal>
{/if}

{#if gameStore.state.pendingAction && gameStore.state.pendingAction.type !== 'Defuse' && gameStore.state.pendingAction.type !== 'PlaceImplodingKitten'}
  {#if gameStore.state.pendingAction.type === 'GarbageCollection' || ('playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id) || (gameStore.state.pendingAction.type === 'Favor' && gameStore.state.pendingAction.targetId === gameStore.localPlayer.id)}
    <Modal
      backdropClass="bg-black/80"
      zIndex="z-100"
      class="w-full max-w-3xl p-6 text-center md:p-10"
    >
      {#if gameStore.state.pendingAction.type === 'SeeTheFuture' || gameStore.state.pendingAction.type === 'ShareTheFuture'}
        <h2
          class="text-accent-blue text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          {gameStore.state.pendingAction.type === 'ShareTheFuture'
            ? 'Share The Future'
            : 'See The Future'}
        </h2>
        <p class="text-brand-dark mb-6 text-lg font-bold md:text-xl">
          3 Kartu teratas di tumpukan:
        </p>
        <div class="mb-8 flex justify-center gap-2 md:gap-4">
          {#each gameStore.state.pendingAction.cards || [] as peekCard, i (peekCard.id)}
            <div class="flex flex-col items-center gap-2">
              <span
                class="text-brand-dark border-brand-dark rounded-full border-2 bg-white px-3 py-1 font-extrabold shadow-[2px_2px_0px_rgba(0,0,0,0.2)]"
                >#{i + 1}</span
              >
              <PlayingCard
                type={peekCard.type}
                class="border-brand-dark w-24 rounded-xl border-[3px] shadow-[4px_4px_0px_rgba(0,0,0,0.4)] md:w-32"
                alt={peekCard.type}
              />
            </div>
          {/each}
        </div>
        <Button variant="red" size="lg" onclick={dismissSeeTheFuture}
          >Tutup</Button
        >
      {:else if gameStore.state.pendingAction.type === 'AlterTheFuture'}
        <h2
          class="text-accent-blue text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          Alter The Future
        </h2>
        <p class="text-brand-dark mb-6 text-lg font-bold md:text-xl">
          Ubah urutan 3 kartu teratas:
        </p>
        <div class="mb-8 flex justify-center gap-2 md:gap-4">
          {#each alteredCards as peekCard, i (peekCard.id)}
            <div class="flex flex-col items-center gap-2">
              <span
                class="text-brand-dark border-brand-dark rounded-full border-2 bg-white px-3 py-1 font-extrabold shadow-[2px_2px_0px_rgba(0,0,0,0.2)]"
                >#{i + 1}</span
              >
              <PlayingCard
                type={peekCard.type}
                class="border-brand-dark w-24 rounded-xl border-[3px] shadow-[4px_4px_0px_rgba(0,0,0,0.4)] md:w-32"
                alt={peekCard.type}
              />
              <div class="mt-2 flex gap-2">
                <button
                  class="border-brand-dark cursor-pointer rounded border-2 bg-gray-200 px-3 py-1 font-bold shadow-[2px_2px_0px_rgba(0,0,0,0.8)] active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                  disabled={i === 0}
                  onclick={() => swapAltered(i, i - 1)}>◀</button
                >
                <button
                  class="border-brand-dark cursor-pointer rounded border-2 bg-gray-200 px-3 py-1 font-bold shadow-[2px_2px_0px_rgba(0,0,0,0.8)] active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                  disabled={i === alteredCards.length - 1}
                  onclick={() => swapAltered(i, i + 1)}>▶</button
                >
              </div>
            </div>
          {/each}
        </div>
        <Button variant="red" size="lg" onclick={submitAlterTheFuture}
          >Selesai</Button
        >
      {:else if gameStore.state.pendingAction.type === 'DigDeeper' && 'card' in gameStore.state.pendingAction}
        <h2
          class="text-accent-blue text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          Dig Deeper
        </h2>
        <p class="text-brand-dark mb-6 text-lg font-bold md:text-xl">
          Kartu teratas saat ini adalah:
        </p>
        <div class="mb-8 flex justify-center">
          <PlayingCard
            type={gameStore.state.pendingAction.card.type}
            class="border-brand-dark w-40 rounded-xl border-4 shadow-[6px_6px_0px_rgba(0,0,0,0.5)] md:w-56"
            alt={gameStore.state.pendingAction.card.type}
          />
        </div>
        <div class="flex flex-col gap-4">
          <Button
            variant="green"
            onclick={() => gameStore.resolvePendingAction({ keepCard: true })}
          >
            Simpan Kartu Ini
          </Button>
          <Button
            variant="red"
            onclick={() => gameStore.resolvePendingAction({ keepCard: false })}
          >
            Kembalikan & Ambil Bawahnya
          </Button>
        </div>
      {:else if gameStore.state.pendingAction.type === 'Bury' && 'card' in gameStore.state.pendingAction}
        <h2
          class="text-brand-purple text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          Bury
        </h2>
        <p class="text-brand-dark mb-4 text-lg font-bold md:text-xl">
          Anda mendapat kartu ini:
        </p>
        <div class="mb-6 flex justify-center">
          <PlayingCard
            type={gameStore.state.pendingAction.card.type}
            class="border-brand-dark w-32 rounded-xl border-[3px] shadow-[4px_4px_0px_rgba(0,0,0,0.4)] md:w-48"
            alt={gameStore.state.pendingAction.card.type}
          />
        </div>
        <p class="text-md text-brand-dark mb-4 font-bold md:text-lg">
          Sisipkan kembali ke deck di posisi:
        </p>
        <div class="flex w-full flex-col gap-3">
          <Button
            variant="blue"
            size="sm"
            onclick={() =>
              gameStore.resolvePendingAction({
                index: gameStore.state.deck.length
              })}
          >
            Paling Atas
          </Button>
          <Button
            variant="yellow"
            size="sm"
            onclick={() =>
              gameStore.resolvePendingAction({
                index: Math.floor(Math.random() * gameStore.state.deck.length)
              })}
          >
            Acak di Tengah
          </Button>
          <Button
            variant="red"
            size="sm"
            onclick={() => gameStore.resolvePendingAction({ index: 0 })}
          >
            Paling Bawah
          </Button>
        </div>
      {:else if gameStore.state.pendingAction.type === 'GarbageCollection'}
        {#if gameStore.state.pendingAction.pendingPlayerIds.includes(gameStore.localPlayer.id)}
          <h2
            class="text-accent-yellow text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
          >
            Garbage Collection
          </h2>
          <p class="text-brand-dark mb-6 text-lg font-bold md:text-xl">
            Pilih 1 kartu dari tangan untuk dibuang ke dek:
          </p>

          <div
            class="mb-6 flex max-h-60 flex-wrap justify-center gap-2 overflow-y-auto p-2"
          >
            {#each gameStore.localPlayer.hand as card (card.id)}
              <button
                class="relative border-4 {selectedGarbageCard === card.id
                  ? 'border-accent-blue scale-105 shadow-[0_0_15px_rgba(59,130,246,0.8)]'
                  : 'border-brand-dark'} w-20 shrink-0 cursor-pointer rounded-xl transition-all outline-none hover:-translate-y-2 hover:shadow-[4px_4px_0px_rgba(0,0,0,0.5)] md:w-24"
                onclick={() => (selectedGarbageCard = card.id)}
              >
                <PlayingCard
                  type={card.type}
                  alt={card.type}
                  class="w-full rounded-lg"
                />
                {#if !['Attack', 'Skip', 'Favor', 'Shuffle', 'SeeTheFuture', 'ExplodingKitten', 'Defuse', 'Reverse', 'TargetedAttack', 'PersonalAttack', 'SuperSkip', 'DrawFromTheBottom', 'SwapTopAndBottom', 'Nope', 'GarbageCollection', 'CatomicBomb'].includes(card.type)}
                  <div
                    class="border-brand-dark absolute right-1 bottom-1 left-1 rounded-md border bg-white/90 px-0.5"
                  >
                    <span
                      class="text-brand-dark block truncate text-center text-[8px] leading-tight font-bold md:text-[10px]"
                      >{card.name}</span
                    >
                  </div>
                {/if}
              </button>
            {/each}
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="blue"
              size="lg"
              disabled={!selectedGarbageCard}
              onclick={submitGarbageCard}
            >
              Kumpulkan Kartu
            </Button>
            {#if gameStore.localPlayer.hand.some((c) => c.type === 'Nope')}
              {@const nopeCard = gameStore.localPlayer.hand.find(
                (c) => c.type === 'Nope'
              )}
              <Button
                variant="red"
                size="lg"
                onclick={() => {
                  if (nopeCard) {
                    gameStore.playCards(gameStore.localPlayer.id, [
                      nopeCard.id
                    ]);
                  }
                }}
              >
                NOPE! 🚫 (BATALKAN)
              </Button>
            {/if}
          </div>
        {:else}
          <h2
            class="text-accent-yellow text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
          >
            Garbage Collection
          </h2>
          <p class="text-brand-dark mt-6 mb-6 text-lg font-bold md:text-xl">
            Menunggu pemain lain memilih kartu... ({gameStore.state.players.filter(
              (p) => p.isAlive && p.hand.length > 0
            ).length - gameStore.state.pendingAction.pendingPlayerIds.length} / {gameStore.state.players.filter(
              (p) => p.isAlive && p.hand.length > 0
            ).length})
          </p>
          <div
            class="border-brand-dark border-t-accent-yellow mx-auto mt-4 mb-4 h-12 w-12 animate-spin rounded-full border-4"
          ></div>
        {/if}
      {:else if gameStore.state.pendingAction.type === 'Favor'}
        {@const requester = gameStore.state.players.find(
          (p) =>
            gameStore.state.pendingAction &&
            'requesterId' in gameStore.state.pendingAction &&
            p.id === gameStore.state.pendingAction.requesterId
        )}
        <h2
          class="text-accent-yellow text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          FAVOR DIMINTA! 🥺
        </h2>
        <p class="text-brand-dark mb-4 text-base font-bold md:text-lg">
          <span class="text-brand-red font-black"
            >{requester?.name || 'Lawan'}</span
          >
          meminta belas kasihanmu!
          <br />Pilih 1 kartu dari tanganmu untuk diberikan kepadanya:
        </p>

        <div
          class="mb-6 flex max-h-60 flex-wrap justify-center gap-2 overflow-y-auto p-2"
        >
          {#each gameStore.localPlayer.hand as card (card.id)}
            <button
              class="relative border-4 {selectedGarbageCard === card.id
                ? 'border-accent-blue scale-105 shadow-[0_0_15px_rgba(59,130,246,0.8)]'
                : 'border-brand-dark'} w-20 shrink-0 cursor-pointer rounded-xl transition-all outline-none hover:-translate-y-2 hover:shadow-[4px_4px_0px_rgba(0,0,0,0.5)] md:w-24"
              onclick={() => (selectedGarbageCard = card.id)}
            >
              <PlayingCard
                type={card.type}
                alt={card.type}
                class="w-full rounded-lg"
              />
            </button>
          {/each}
        </div>

        <Button
          variant="yellow"
          size="lg"
          disabled={!selectedGarbageCard}
          onclick={() => {
            if (selectedGarbageCard) {
              gameStore.resolvePendingAction({
                garbageCardId: selectedGarbageCard
              });
              selectedGarbageCard = null;
            }
          }}
        >
          BERIKAN KARTU INI 🎁
        </Button>
      {:else if gameStore.state.pendingAction.type === 'Attack' || gameStore.state.pendingAction.type === 'SelectTargetedAttack'}
        {@const aliveOpponents = gameStore.state.players.filter(
          (p) => p.isAlive && p.id !== gameStore.localPlayer.id
        )}
        <h2
          class="text-brand-red text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          SERANG SIAPA? ⚔️
        </h2>
        <p class="text-brand-dark mb-6 text-base font-bold md:text-lg">
          Pilih pemain yang ingin Anda paksa mengambil <b
            >2 giliran berturut-turut</b
          >:
        </p>

        <div class="mb-6 flex flex-wrap justify-center gap-3 sm:gap-4">
          {#each aliveOpponents as opponent (opponent.id)}
            <button
              type="button"
              class="border-brand-dark group relative flex flex-col items-center gap-2 rounded-2xl border-3 bg-white p-3 shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 hover:bg-red-50 hover:shadow-[5px_5px_0px_var(--color-brand-dark)] active:translate-y-0.5 active:shadow-none"
              onclick={() => {
                gameStore.resolvePendingAction({ playerId: opponent.id });
              }}
            >
              <Avatar
                player={opponent}
                class="h-14 w-14 border-3 sm:h-16 sm:w-16"
              />
              <span
                class="text-brand-dark max-w-24 truncate text-xs font-black sm:text-sm"
              >
                {opponent.name}
                {opponent.isBot ? '(Bot)' : ''}
              </span>
              <span
                class="bg-brand-red rounded-full border border-black px-2 py-0.5 text-[10px] font-black text-white shadow-sm"
              >
                SERANG 🎯
              </span>
            </button>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectFavorTarget'}
        {@const opponentsWithCards = gameStore.state.players.filter(
          (p) =>
            p.isAlive && p.id !== gameStore.localPlayer.id && p.hand.length > 0
        )}
        <h2
          class="text-accent-yellow text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          MINTA KARTU DARI SIAPA? 🥺
        </h2>
        <p class="text-brand-dark mb-6 text-base font-bold md:text-lg">
          Pilih pemain yang harus menyerahkan 1 kartu pilihannya untuk Anda:
        </p>

        <div class="mb-6 flex flex-wrap justify-center gap-3 sm:gap-4">
          {#each opponentsWithCards as opponent (opponent.id)}
            <button
              type="button"
              class="border-brand-dark group relative flex flex-col items-center gap-2 rounded-2xl border-3 bg-white p-3 shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 hover:bg-yellow-50 hover:shadow-[5px_5px_0px_var(--color-brand-dark)] active:translate-y-0.5 active:shadow-none"
              onclick={() => {
                gameStore.resolvePendingAction({ playerId: opponent.id });
              }}
            >
              <Avatar
                player={opponent}
                class="h-14 w-14 border-3 sm:h-16 sm:w-16"
              />
              <span
                class="text-brand-dark max-w-24 truncate text-xs font-black sm:text-sm"
              >
                {opponent.name} ({opponent.hand.length} kartu)
              </span>
              <span
                class="bg-accent-yellow text-brand-dark rounded-full border border-black px-2 py-0.5 text-[10px] font-black shadow-sm"
              >
                PILIH 🎁
              </span>
            </button>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectCurseTarget'}
        {@const aliveOpponents = gameStore.state.players.filter(
          (p) => p.isAlive && p.id !== gameStore.localPlayer.id
        )}
        <h2
          class="text-brand-purple text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          KUTUK SIAPA? 😾
        </h2>
        <p class="text-brand-dark mb-6 text-base font-bold md:text-lg">
          Pilih pemain yang kartunya akan dibalik (Bermain Buta):
        </p>

        <div class="mb-6 flex flex-wrap justify-center gap-3 sm:gap-4">
          {#each aliveOpponents as opponent (opponent.id)}
            <button
              type="button"
              class="border-brand-dark group relative flex flex-col items-center gap-2 rounded-2xl border-3 bg-white p-3 shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 hover:bg-purple-50 hover:shadow-[5px_5px_0px_var(--color-brand-dark)] active:translate-y-0.5 active:shadow-none"
              onclick={() => {
                gameStore.resolvePendingAction({ playerId: opponent.id });
              }}
            >
              <Avatar
                player={opponent}
                class="h-14 w-14 border-3 sm:h-16 sm:w-16"
              />
              <span
                class="text-brand-dark max-w-24 truncate text-xs font-black sm:text-sm"
              >
                {opponent.name}
              </span>
              <span
                class="bg-brand-purple rounded-full border border-black px-2 py-0.5 text-[10px] font-black text-white shadow-sm"
              >
                KUTUK
              </span>
            </button>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectMarkTarget'}
        {@const opponentsWithCards = gameStore.state.players.filter(
          (p) =>
            p.isAlive && p.id !== gameStore.localPlayer.id && p.hand.length > 0
        )}
        <h2
          class="text-accent-blue text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          TANDAI KARTU SIAPA?
        </h2>
        <p class="text-brand-dark mb-6 text-base font-bold md:text-lg">
          Pilih pemain yang 1 kartunya akan diungkap ke semua orang:
        </p>

        <div class="mb-6 flex flex-wrap justify-center gap-3 sm:gap-4">
          {#each opponentsWithCards as opponent (opponent.id)}
            <button
              type="button"
              class="border-brand-dark group relative flex flex-col items-center gap-2 rounded-2xl border-3 bg-white p-3 shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 hover:bg-blue-50 hover:shadow-[5px_5px_0px_var(--color-brand-dark)] active:translate-y-0.5 active:shadow-none"
              onclick={() => {
                gameStore.resolvePendingAction({ playerId: opponent.id });
              }}
            >
              <Avatar
                player={opponent}
                class="h-14 w-14 border-3 sm:h-16 sm:w-16"
              />
              <span
                class="text-brand-dark max-w-24 truncate text-xs font-black sm:text-sm"
              >
                {opponent.name} ({opponent.hand.length} kartu)
              </span>
              <span
                class="bg-accent-blue rounded-full border border-black px-2 py-0.5 text-[10px] font-black text-white shadow-sm"
              >
                TANDAI
              </span>
            </button>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectPairTarget'}
        {@const opponentsWithCards = gameStore.state.players.filter(
          (p) =>
            p.isAlive && p.id !== gameStore.localPlayer.id && p.hand.length > 0
        )}
        <h2
          class="text-brand-red text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          CURI 1 KARTU TERTUTUP (PAIR)
        </h2>
        <p class="text-brand-dark mb-4 text-sm font-bold md:text-base">
          Pilih target lawan, lalu klik <b>kartu punggung tertutup</b> yang ingin
          Anda curi:
        </p>

        <div class="flex max-h-72 flex-col gap-6 overflow-y-auto p-2">
          {#each opponentsWithCards as opponent (opponent.id)}
            <div
              class="border-brand-dark flex flex-col items-center rounded-2xl border-3 bg-amber-50 p-4 shadow-[3px_3px_0px_var(--color-brand-dark)]"
            >
              <div class="mb-3 flex items-center gap-2">
                <Avatar player={opponent} class="h-10 w-10 border-2" />
                <span class="text-brand-dark text-sm font-black">
                  Tangan {opponent.name} ({opponent.hand.length} kartu):
                </span>
              </div>
              <div class="flex flex-wrap justify-center gap-2">
                {#each opponent.hand as targetCard, cIdx (targetCard.id)}
                  <button
                    type="button"
                    class="border-brand-dark relative h-20 w-14 cursor-pointer overflow-hidden rounded-lg border-2 bg-white shadow-[2px_2px_0px_rgba(0,0,0,0.5)] transition-all hover:-translate-y-1 hover:scale-110 active:scale-95 sm:h-24 sm:w-16"
                    title="Curi Kartu #{cIdx + 1}"
                    onclick={() => {
                      gameStore.resolvePendingAction({
                        playerId: opponent.id,
                        garbageCardId: targetCard.id
                      });
                    }}
                  >
                    <img
                      src="/cards/card_back.png"
                      class="h-full w-full object-cover"
                      alt="Kartu Tertutup"
                    />
                    <span
                      class="absolute right-1 bottom-1 left-1 rounded bg-black/80 py-0.5 text-center text-[9px] font-black text-white"
                    >
                      #{cIdx + 1}
                    </span>
                  </button>
                {/each}
              </div>
            </div>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectThreeCardTarget'}
        {@const opponentsWithCards = gameStore.state.players.filter(
          (p) =>
            p.isAlive && p.id !== gameStore.localPlayer.id && p.hand.length > 0
        )}
        <h2
          class="text-accent-green text-shadow-chunky mb-2 flex -rotate-1 items-center justify-center gap-2 text-3xl font-extrabold uppercase md:text-4xl"
        >
          <span>RAMPAS KARTU TERBUKA</span>
        </h2>
        <p class="text-brand-dark mb-4 text-sm font-bold md:text-base">
          Karena Anda mengeluarkan 3 kartu kucing yang sama, Anda berhak <b
            >melihat seluruh kartu lawan</b
          > dan memilih kartu apa saja secara bebas:
        </p>

        <div class="flex max-h-72 flex-col gap-6 overflow-y-auto p-2">
          {#each opponentsWithCards as opponent (opponent.id)}
            <div
              class="border-brand-dark flex flex-col items-center rounded-2xl border-3 bg-green-50 p-4 shadow-[3px_3px_0px_var(--color-brand-dark)]"
            >
              <div class="mb-3 flex items-center gap-2">
                <Avatar player={opponent} class="h-10 w-10 border-2" />
                <span class="text-brand-dark text-sm font-black">
                  Koleksi {opponent.name} ({opponent.hand.length} kartu):
                </span>
              </div>
              <div class="flex flex-wrap justify-center gap-2">
                {#each opponent.hand as targetCard (targetCard.id)}
                  <button
                    type="button"
                    class="border-brand-dark relative w-16 cursor-pointer overflow-hidden rounded-xl border-3 bg-white shadow-[3px_3px_0px_rgba(0,0,0,0.5)] transition-all hover:-translate-y-1 hover:scale-110 active:scale-95 sm:w-20"
                    title="Rampas {targetCard.name}"
                    onclick={() => {
                      gameStore.resolvePendingAction({
                        playerId: opponent.id,
                        garbageCardId: targetCard.id
                      });
                    }}
                  >
                    <PlayingCard
                      type={targetCard.type}
                      alt={targetCard.type}
                      class="w-full rounded-lg"
                    />
                    <div
                      class="bg-accent-green text-brand-dark border-brand-dark truncate border-t p-0.5 text-center text-[8px] font-black sm:text-[9px]"
                    >
                      RAMPAS
                    </div>
                  </button>
                {/each}
              </div>
            </div>
          {/each}
        </div>
      {:else if gameStore.state.pendingAction.type === 'SelectFiveCardTarget'}
        {@const recoverableCards = gameStore.state.discardPile.filter(
          (c) => !['ExplodingKitten', 'ImplodingKitten'].includes(c.type)
        )}
        <h2
          class="text-accent-blue text-shadow-chunky mb-2 -rotate-1 text-3xl font-extrabold uppercase md:text-4xl"
        >
          PILIH KARTU DARI TUMPUKAN BUANG
        </h2>
        <p class="text-brand-dark mb-4 text-sm font-bold md:text-base">
          Karena Anda mengeluarkan <b>5 kartu dengan simbol berbeda</b>, pilih
          <b>1 kartu apa saja</b> dari tumpukan buang untuk diambil ke tangan Anda:
        </p>

        {#if recoverableCards.length === 0}
          <p class="my-6 text-gray-500 italic">
            Tidak ada kartu yang bisa diambil dari tumpukan buang.
          </p>
          <Button
            variant="blue"
            size="lg"
            onclick={() => gameStore.resolvePendingAction()}
          >
            Tutup
          </Button>
        {:else}
          <div
            class="mb-6 flex max-h-72 flex-wrap justify-center gap-3 overflow-y-auto p-2"
          >
            {#each recoverableCards as discardCard (discardCard.id)}
              <button
                type="button"
                class="border-brand-dark group relative w-16 cursor-pointer overflow-hidden rounded-xl border-3 bg-white shadow-[3px_3px_0px_rgba(0,0,0,0.5)] transition-all hover:-translate-y-1 hover:scale-110 active:scale-95 sm:w-20"
                title="Ambil {discardCard.name}"
                onclick={() => {
                  gameStore.resolvePendingAction({
                    garbageCardId: discardCard.id
                  });
                }}
              >
                <PlayingCard
                  type={discardCard.type}
                  alt={discardCard.type}
                  class="w-full rounded-lg"
                />
                <div
                  class="bg-accent-blue border-brand-dark truncate border-t p-0.5 text-center text-[8px] font-black text-white sm:text-[9px]"
                >
                  AMBIL
                </div>
              </button>
            {/each}
          </div>
        {/if}
      {/if}
    </Modal>
  {/if}
{/if}
