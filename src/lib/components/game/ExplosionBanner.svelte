<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import Avatar from '$lib/components/ui/Avatar.svelte';

  let alert = $derived(gameStore.state.explosionAlert);
  let player = $derived(
    alert ? gameStore.state.players.find((p) => p.id === alert.playerId) : null
  );

  // Auto clear notification after 4 seconds
  $effect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        if (gameStore.state.explosionAlert?.timestamp === alert.timestamp) {
          gameStore.state.explosionAlert = null;
        }
      }, 4000);
      return () => clearTimeout(timer);
    }
  });
</script>

{#if alert && player}
  <div
    class="animate-in fade-in zoom-in-95 pointer-events-none fixed inset-0 z-90 flex flex-col items-center justify-center bg-black/70 p-4 backdrop-blur-sm duration-300"
  >
    <div
      class="border-brand-dark animate-in zoom-in-90 relative flex w-full max-w-md flex-col items-center overflow-hidden rounded-3xl border-4 bg-white p-6 text-center shadow-[8px_8px_0px_var(--color-brand-dark)] duration-300 md:p-8 {alert.status ===
      'exploding'
        ? 'ring-8 ring-red-500/40'
        : ''}"
    >
      <!-- Top Comic Hazard Stripes Background Accent -->
      <div
        class="border-brand-dark absolute top-0 right-0 left-0 h-3 border-b-2 {alert.status ===
        'exploding'
          ? 'bg-repeating-linear-to-r from-red-500 from-0% via-yellow-400 via-50% to-red-500 to-100%'
          : 'bg-repeating-linear-to-r from-amber-400 from-0% via-yellow-200 via-50% to-amber-400 to-100%'}"
        style="background-size: 30px 30px;"
      ></div>

      {#if alert.status === 'defused'}
        <!-- Bom ditarik & Dijinakkan -->
        <div
          class="border-brand-dark mt-1 mb-2 flex items-center gap-2.5 rounded-full border-2 bg-amber-100 px-3.5 py-1 shadow-xs"
        >
          <Avatar {player} class="h-8 w-8 border-2" />
          <span class="text-brand-dark text-base font-black">{player.name}</span
          >
        </div>

        <div class="relative my-3 flex flex-col items-center">
          <div class="h-44 w-32 shrink-0 animate-bounce">
            <PlayingCard
              type={alert.card.type}
              class="border-brand-dark h-full w-full rounded-2xl border-4 shadow-[6px_6px_0px_var(--color-brand-dark)]"
              alt={alert.card.name}
            />
          </div>
          <div
            class="bg-accent-red border-brand-dark absolute -top-3 -right-4 flex -rotate-6 items-center gap-1 rounded-xl border-3 px-3 py-1 text-xs font-black text-white shadow-[2px_2px_0px_var(--color-brand-dark)]"
          >
            <span>AWAS BOM!</span>
          </div>
        </div>

        <div
          class="border-brand-dark mt-2 w-full rounded-2xl border-3 bg-linear-to-b from-amber-100 to-yellow-50 p-3.5 text-center shadow-[3px_3px_0px_var(--color-brand-dark)]"
        >
          <h3
            class="text-brand-dark flex items-center justify-center gap-1.5 text-base font-black uppercase md:text-lg"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              class="h-5 w-5 animate-pulse text-amber-600"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            <span>BERHASIL DIJINAKKAN!</span>
          </h3>
          <p class="mt-1 text-xs font-bold text-gray-700">
            {player.name} mengeluarkan <b>Defuse 🛡️</b> dan sedang menyelipkan kembali
            bom ke dalam dek!
          </p>
        </div>
      {:else if alert.status === 'reinserted'}
        <!-- Bom dimasukkan kembali ke deck -->
        <div
          class="border-brand-dark mt-1 mb-2 flex items-center gap-2 rounded-full border-2 bg-green-100 px-3 py-1 shadow-xs"
        >
          <Avatar {player} class="h-8 w-8 border-2" />
          <span class="text-brand-dark text-sm font-black">{player.name}</span>
        </div>

        <div class="my-3 flex items-center justify-center gap-4">
          <div class="h-28 w-20 shrink-0 scale-95 opacity-80">
            <PlayingCard
              type={alert.card.type}
              class="border-brand-dark h-full w-full rounded-xl border-3 shadow-sm"
              alt={alert.card.name}
            />
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="text-brand-dark h-8 w-8 animate-pulse"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
          <div
            class="border-brand-dark bg-brand-red flex h-28 w-20 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border-3 p-1 text-center font-black text-white shadow-[4px_4px_0px_rgba(0,0,0,0.5)]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="mb-1 h-8 w-8 text-white"
            >
              <rect width="14" height="18" x="5" y="3" rx="2" />
              <path d="M9 7h6" />
              <path d="M9 12h6" />
            </svg>
            <span class="text-[10px] tracking-tighter uppercase">DEK KARTU</span
            >
          </div>
        </div>

        <div
          class="border-brand-dark mt-2 w-full rounded-2xl border-3 bg-linear-to-b from-green-100 to-emerald-50 p-3.5 text-center shadow-[3px_3px_0px_var(--color-brand-dark)]"
        >
          <h3 class="text-base font-black text-green-900 uppercase">
            BOM DIKEMBALIKAN KE DEK
          </h3>
          <p class="mt-1 text-xs font-bold text-gray-800">
            {#if alert.insertIndex !== undefined}
              {#if alert.insertIndex === gameStore.state.deck.length}
                Ditaruh di <b class="text-brand-red">Paling Atas Dek</b>! (Awas
                giliran berikutnya!)
              {:else if alert.insertIndex === 0}
                Ditaruh di <b class="text-accent-green">Paling Bawah Dek</b>!
                (Posisi Teraman)
              {:else}
                Ditaruh di <b class="text-brand-dark"
                  >tumpukan ke-{gameStore.state.deck.length -
                    alert.insertIndex +
                    1} dari atas</b
                >!
              {/if}
            {:else}
              Bom telah diselipkan kembali secara rahasia ke dalam dek!
            {/if}
          </p>
        </div>
      {:else if alert.status === 'exploding'}
        <!-- Meledak Mati -->
        <div
          class="border-brand-dark mt-1 mb-2 flex items-center gap-2 rounded-full border-2 bg-red-100 px-3.5 py-1 shadow-xs"
        >
          <Avatar {player} class="h-9 w-9 border-2" />
          <span class="text-brand-dark text-lg font-black">{player.name}</span>
        </div>

        <!-- Dramatic Exploding Cat Card with Flame Glow -->
        <div class="relative my-3 flex flex-col items-center">
          <div class="relative h-44 w-32 shrink-0 animate-pulse">
            <PlayingCard
              type="ExplodingKitten"
              class="border-brand-dark h-full w-full rounded-2xl border-4 shadow-[0_0_35px_rgba(239,68,68,0.9)]"
              alt="Exploding Kitten"
            />
            <div
              class="absolute inset-0 animate-ping rounded-2xl bg-red-600/30"
            ></div>
          </div>
          <div
            class="border-brand-dark absolute -bottom-3 rotate-3 rounded-xl border-3 bg-black px-3 py-1 text-xs font-black text-white shadow-[3px_3px_0px_var(--color-brand-dark)]"
          >
            K.O. / ELIMINATED!
          </div>
        </div>

        <div
          class="border-brand-dark mt-4 w-full rounded-2xl border-3 bg-linear-to-b from-red-100 to-rose-50 p-4 text-center shadow-[4px_4px_0px_var(--color-brand-dark)]"
        >
          <h3
            class="text-brand-red text-xl font-black tracking-tight uppercase"
          >
            BOOOOM! MELEDAK HANCUR!
          </h3>
          <p class="mt-1 text-xs font-bold text-gray-700">
            {player.name} tidak memiliki kartu Defuse dan telah
            <b>gugur dari pertempuran</b>!
          </p>
        </div>
      {/if}
    </div>
  </div>
{/if}
