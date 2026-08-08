<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import type { Card } from '$lib/types/game';
  import Button from '$lib/components/ui/Button.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';

  let alteredCards = $state<Card[]>([]);

  $effect(() => {
    if (gameStore.state.pendingAction?.type === "AlterTheFuture" && alteredCards.length === 0) {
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
</script>

{#if gameStore.state.pendingAction?.type === 'Defuse' && ('playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id)}
  <Modal backdropClass="bg-black/90" zIndex="z-120" class="w-[95%] max-w-xl text-center p-6 md:p-10">
      <h1 class="text-4xl md:text-5xl font-extrabold text-accent-green uppercase tracking-tighter rotate-1 text-shadow-chunky mb-2">
        BOMB DEFUSED!
      </h1>
      <p class="text-lg md:text-xl font-bold text-brand-dark mb-8">Pilih posisi untuk mengembalikan Exploding Kitten ke dalam tumpukan:</p>
      
      <div class="flex flex-col gap-4 w-full">
        <Button variant="blue" onclick={() => gameStore.resolveDefuse(gameStore.state.deck.length)}>
          Paling Atas
        </Button>
        <Button variant="yellow" onclick={() => gameStore.resolveDefuse(Math.floor(Math.random() * gameStore.state.deck.length))}>
          Acak (Tengah)
        </Button>
        <Button variant="red" onclick={() => gameStore.resolveDefuse(0)}>
          Paling Bawah
        </Button>
      </div>
  </Modal>
{/if}

{#if gameStore.state.pendingAction?.type === 'PlaceImplodingKitten' && ('playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id)}
  <Modal backdropClass="bg-black/90" zIndex="z-120" class="w-[95%] max-w-xl text-center p-6 md:p-10">
      <h1 class="text-4xl md:text-5xl font-extrabold text-brand-red uppercase tracking-tighter rotate-1 text-shadow-chunky mb-2">
        IMPLODING KITTEN!
      </h1>
      <p class="text-lg md:text-xl font-bold text-brand-dark mb-8">Pilih posisi untuk mengembalikan Imploding Kitten secara Face-Up:</p>
      
      <div class="flex flex-col gap-4 w-full">
        <Button variant="blue" onclick={() => gameStore.resolveDefuse(gameStore.state.deck.length)}>
          Paling Atas
        </Button>
        <Button variant="yellow" onclick={() => gameStore.resolveDefuse(Math.floor(Math.random() * gameStore.state.deck.length))}>
          Acak (Tengah)
        </Button>
        <Button variant="red" onclick={() => gameStore.resolveDefuse(0)}>
          Paling Bawah
        </Button>
      </div>
  </Modal>
{/if}

{#if gameStore.state.pendingAction && gameStore.state.pendingAction.type !== 'Defuse' && gameStore.state.pendingAction.type !== 'PlaceImplodingKitten'}
  {#if gameStore.state.pendingAction.type === 'GarbageCollection' || ('playerId' in gameStore.state.pendingAction && gameStore.state.pendingAction.playerId === gameStore.localPlayer.id)}
  <Modal backdropClass="bg-black/80" zIndex="z-100" class="w-[95%] max-w-3xl text-center p-6 md:p-10 overflow-x-auto">
      {#if gameStore.state.pendingAction.type === 'SeeTheFuture' || gameStore.state.pendingAction.type === 'ShareTheFuture'}
        <h2 class="text-3xl md:text-4xl font-extrabold text-accent-blue mb-2 uppercase -rotate-1 text-shadow-chunky">
          {gameStore.state.pendingAction.type === 'ShareTheFuture' ? 'Share The Future' : 'See The Future'}
        </h2>
        <p class="text-lg md:text-xl font-bold text-brand-dark mb-6">3 Kartu teratas di tumpukan:</p>
        <div class="flex justify-center gap-2 md:gap-4 mb-8">
          {#each gameStore.state.pendingAction.cards || [] as peekCard, i (peekCard.id)}
            <div class="flex flex-col items-center gap-2">
              <span class="font-extrabold text-brand-dark bg-white px-3 py-1 rounded-full border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.2)]">#{i+1}</span>
              <PlayingCard type={peekCard.type} class="w-24 md:w-32 rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_rgba(0,0,0,0.4)]" alt={peekCard.type} />
            </div>
          {/each}
        </div>
        <Button variant="red" size="lg" onclick={dismissSeeTheFuture}>Tutup</Button>
      {:else if gameStore.state.pendingAction.type === 'AlterTheFuture'}
        <h2 class="text-3xl md:text-4xl font-extrabold text-accent-blue mb-2 uppercase -rotate-1 text-shadow-chunky">Alter The Future</h2>
        <p class="text-lg md:text-xl font-bold text-brand-dark mb-6">Ubah urutan 3 kartu teratas:</p>
        <div class="flex justify-center gap-2 md:gap-4 mb-8">
          {#each alteredCards as peekCard, i (peekCard.id)}
            <div class="flex flex-col items-center gap-2">
              <span class="font-extrabold text-brand-dark bg-white px-3 py-1 rounded-full border-2 border-brand-dark shadow-[2px_2px_0px_rgba(0,0,0,0.2)]">#{i+1}</span>
              <PlayingCard type={peekCard.type} class="w-24 md:w-32 rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_rgba(0,0,0,0.4)]" alt={peekCard.type} />
              <div class="flex gap-2 mt-2">
                <button class="bg-gray-200 border-2 border-brand-dark rounded px-3 py-1 font-bold disabled:opacity-50 shadow-[2px_2px_0px_rgba(0,0,0,0.8)] active:translate-y-0.5 active:shadow-none cursor-pointer" disabled={i === 0} onclick={() => swapAltered(i, i - 1)}>◀</button>
                <button class="bg-gray-200 border-2 border-brand-dark rounded px-3 py-1 font-bold disabled:opacity-50 shadow-[2px_2px_0px_rgba(0,0,0,0.8)] active:translate-y-0.5 active:shadow-none cursor-pointer" disabled={i === alteredCards.length - 1} onclick={() => swapAltered(i, i + 1)}>▶</button>
              </div>
            </div>
          {/each}
        </div>
        <Button variant="red" size="lg" onclick={submitAlterTheFuture}>Selesai</Button>
      {:else if gameStore.state.pendingAction.type === 'DigDeeper' && 'card' in gameStore.state.pendingAction}
        <h2 class="text-3xl md:text-4xl font-extrabold text-accent-blue mb-2 uppercase -rotate-1 text-shadow-chunky">Dig Deeper</h2>
        <p class="text-lg md:text-xl font-bold text-brand-dark mb-6">Kartu teratas saat ini adalah:</p>
        <div class="flex justify-center mb-8">
          <PlayingCard type={gameStore.state.pendingAction.card.type} class="w-40 md:w-56 rounded-xl border-[4px] border-brand-dark shadow-[6px_6px_0px_rgba(0,0,0,0.5)]" alt={gameStore.state.pendingAction.card.type} />
        </div>
        <div class="flex flex-col gap-4">
          <Button variant="green" onclick={() => gameStore.resolvePendingAction({ keepCard: true })}>
            Simpan Kartu Ini
          </Button>
          <Button variant="red" onclick={() => gameStore.resolvePendingAction({ keepCard: false })}>
            Kembalikan & Ambil Bawahnya
          </Button>
        </div>
      {:else if gameStore.state.pendingAction.type === 'Bury' && 'card' in gameStore.state.pendingAction}
        <h2 class="text-3xl md:text-4xl font-extrabold text-brand-purple mb-2 uppercase -rotate-1 text-shadow-chunky">Bury</h2>
        <p class="text-lg md:text-xl font-bold text-brand-dark mb-4">Anda mendapat kartu ini:</p>
        <div class="flex justify-center mb-6">
          <PlayingCard type={gameStore.state.pendingAction.card.type} class="w-32 md:w-48 rounded-xl border-[3px] border-brand-dark shadow-[4px_4px_0px_rgba(0,0,0,0.4)]" alt={gameStore.state.pendingAction.card.type} />
        </div>
        <p class="text-md md:text-lg font-bold text-brand-dark mb-4">Sisipkan kembali ke deck di posisi:</p>
        <div class="flex flex-col gap-3 w-full">
          <Button variant="blue" size="sm" onclick={() => gameStore.resolvePendingAction({ index: gameStore.state.deck.length })}>
            Paling Atas
          </Button>
          <Button variant="yellow" size="sm" onclick={() => gameStore.resolvePendingAction({ index: Math.floor(Math.random() * gameStore.state.deck.length) })}>
            Acak di Tengah
          </Button>
          <Button variant="red" size="sm" onclick={() => gameStore.resolvePendingAction({ index: 0 })}>
            Paling Bawah
          </Button>
        </div>
      {:else if gameStore.state.pendingAction.type === 'GarbageCollection'}
        {#if gameStore.state.pendingAction.pendingPlayerIds.includes(gameStore.localPlayer.id)}
           <h2 class="text-3xl md:text-4xl font-extrabold text-accent-yellow mb-2 uppercase -rotate-1 text-shadow-chunky">Garbage Collection</h2>
           <p class="text-lg md:text-xl font-bold text-brand-dark mb-6">Pilih 1 kartu dari tangan untuk dibuang ke dek:</p>
           
           <div class="flex flex-wrap justify-center gap-2 mb-6 max-h-60 overflow-y-auto p-2">
             {#each gameStore.localPlayer.hand as card (card.id)}
               <button 
                 class="relative border-4 {selectedGarbageCard === card.id ? 'border-accent-blue shadow-[0_0_15px_rgba(59,130,246,0.8)] scale-105' : 'border-brand-dark'} rounded-xl cursor-pointer transition-all w-20 md:w-24 shrink-0 hover:-translate-y-2 hover:shadow-[4px_4px_0px_rgba(0,0,0,0.5)] outline-none"
                 onclick={() => selectedGarbageCard = card.id}
               >
                 <PlayingCard type={card.type} alt={card.type} class="w-full rounded-lg" />
                 {#if !['Attack', 'Skip', 'Favor', 'Shuffle', 'SeeTheFuture', 'ExplodingKitten', 'Defuse', 'Reverse', 'TargetedAttack', 'PersonalAttack', 'SuperSkip', 'DrawFromTheBottom', 'SwapTopAndBottom', 'Nope', 'GarbageCollection', 'CatomicBomb'].includes(card.type)}
                   <div class="absolute bottom-1 left-1 right-1 bg-white/90 border border-brand-dark rounded-md px-0.5">
                     <span class="text-[8px] md:text-[10px] font-bold text-brand-dark leading-tight block text-center truncate">{card.name}</span>
                   </div>
                 {/if}
               </button>
             {/each}
           </div>

           <Button variant="blue" size="lg" disabled={!selectedGarbageCard} onclick={submitGarbageCard}>
             Kumpulkan Kartu
           </Button>
        {:else}
           <h2 class="text-3xl md:text-4xl font-extrabold text-accent-yellow mb-2 uppercase -rotate-1 text-shadow-chunky">Garbage Collection</h2>
           <p class="text-lg md:text-xl font-bold text-brand-dark mt-6 mb-6">Menunggu pemain lain memilih kartu... ({gameStore.state.players.filter(p => p.isAlive && p.hand.length > 0).length - gameStore.state.pendingAction.pendingPlayerIds.length} / {gameStore.state.players.filter(p => p.isAlive && p.hand.length > 0).length})</p>
           <div class="w-12 h-12 border-4 border-brand-dark border-t-accent-yellow rounded-full animate-spin mx-auto mt-4 mb-4"></div>
        {/if}
      {/if}
  </Modal>
  {/if}
{/if}
