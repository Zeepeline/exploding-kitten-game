<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';
</script>

<div class="hidden lg:flex w-80 bg-brand-offwhite border-l-[6px] border-brand-dark flex-col h-screen shadow-[-6px_0px_15px_rgba(0,0,0,0.1)] z-20 shrink-0">
  <div class="p-4 bg-accent-blue border-b-4 border-brand-dark">
    <h2 class="text-white font-extrabold text-2xl m-0 uppercase tracking-wide text-shadow-chunky text-center">Riwayat Aksi</h2>
  </div>
  <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
    {#if gameStore.state.actionHistory.length === 0}
      <p class="text-brand-gray font-bold text-center italic mt-10">Belum ada aksi yang terjadi.</p>
    {:else}
      {#each gameStore.state.actionHistory.slice().reverse() as log (log.id)}
        <div class="bg-white p-3 rounded-xl border-[3px] border-brand-dark shadow-[3px_3px_0px_var(--color-brand-dark)]">
          <p class="text-brand-dark font-bold text-sm m-0">{log.message}</p>
          <span class="text-xs text-brand-gray font-semibold mt-1 block">
            {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      {/each}
    {/if}
  </div>
</div>
