<script lang="ts">
  import type { CardGuide } from '$lib/data/cardGuides';

  let { card }: { card: CardGuide } = $props();
</script>

<div
  class="bg-brand-offwhite border-brand-dark flex flex-row items-center gap-4 rounded-2xl border-2 p-3.5 shadow-[4px_4px_0_var(--color-brand-dark)] transition-transform duration-200 hover:scale-[1.02] sm:flex-col sm:gap-0 sm:p-3 sm:hover:scale-105"
>
  <!-- Card Image (Left on mobile, Top on tablet/desktop) -->
  <div
    class="border-brand-dark flex shrink-0 items-center justify-center rounded-xl border-2 bg-white p-2 shadow-inner sm:mb-3 sm:w-full"
  >
    <img
      src={card.image}
      alt={card.name}
      class="h-44 w-32 rounded-lg object-contain sm:h-36 sm:w-auto md:h-32"
    />
  </div>

  <!-- Text Details (Right side on mobile, Bottom on tablet/desktop) -->
  <div class="flex flex-1 flex-col justify-center text-left sm:text-center">
    <h4
      class="mb-1.5 text-base leading-tight font-black uppercase sm:text-sm md:text-base"
      style="color: {card.color}; text-shadow: 1px 1px 0px #1c1c1c; -webkit-text-stroke: 0.5px #1c1c1c;"
    >
      {card.name}
    </h4>
    <p
      class="text-xs leading-relaxed font-semibold text-gray-800 sm:text-[10px] md:text-xs"
    >
      {card.desc}
    </p>
  </div>
</div>
