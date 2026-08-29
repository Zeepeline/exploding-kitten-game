<script lang="ts">
  import PlayingCard from '$lib/components/ui/PlayingCard.svelte';
  import type { Card } from '$lib/types/game';

  let { detailCard }: { detailCard: Card | null } = $props();
</script>

<div
  class="bg-brand-offwhite border-brand-dark z-20 hidden h-dvh w-88 shrink-0 flex-col items-center justify-start border-r-[6px] p-4 shadow-[6px_0px_15px_rgba(0,0,0,0.1)] transition-all lg:flex xl:w-104 xl:p-6"
>
  <div class="bg-accent-blue border-brand-dark mb-6 w-full border-b-4 pb-2">
    <h2
      class="text-shadow-chunky m-0 text-center text-2xl font-extrabold tracking-wide text-white uppercase xl:text-3xl"
    >
      Detail Kartu
    </h2>
  </div>
  {#if detailCard}
    <div
      class="animate-in fade-in zoom-in flex w-full flex-col items-center px-2 duration-200"
    >
      <PlayingCard
        type={detailCard.type}
        class="border-brand-dark mb-6 w-72 rounded-2xl border-4 shadow-[4px_4px_0px_var(--color-brand-dark)] xl:mb-8 xl:w-80 xl:border-[6px] xl:shadow-[6px_6px_0px_var(--color-brand-dark)]"
        alt={detailCard.type}
      />
      <h3
        class="text-brand-dark mb-3 w-full px-2 text-center text-2xl leading-tight font-extrabold wrap-break-word uppercase xl:mb-4 xl:text-4xl"
      >
        {detailCard.name || detailCard.type}
      </h3>
      {#if detailCard.description}
        <div
          class="border-brand-dark relative mt-2 w-full max-w-[90%] rounded-2xl border-4 bg-white p-3 shadow-[4px_4px_0px_var(--color-brand-dark)] xl:p-4"
        >
          <span
            class="bg-accent-yellow text-brand-dark border-brand-dark absolute -top-3.5 left-1/2 -translate-x-1/2 -rotate-2 rounded-full border-[3px] px-3 py-0.5 text-xs font-black xl:text-sm"
            >INFO KARTU</span
          >
          <p
            class="text-brand-gray mt-2 w-full text-center text-base leading-snug font-extrabold wrap-break-word xl:text-lg"
          >
            {detailCard.description}
          </p>
        </div>
      {/if}
    </div>
  {:else}
    <p class="text-brand-gray mt-10 text-center font-bold italic">
      Pilih kartu untuk melihat detailnya.
    </p>
  {/if}
</div>
