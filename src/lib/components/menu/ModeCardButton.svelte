<script lang="ts">
  import { audio } from '$lib/utils/audio';

  let {
    title,
    subtitle,
    icon,
    bgColor,
    rotation = '0deg',
    onclick
  }: {
    title: string | string[];
    subtitle: string;
    icon: string;
    bgColor: string;
    rotation?: string;
    onclick: () => void;
  } = $props();

  let titleLines = $derived(
    Array.isArray(title) ? title : title.split('<br/>')
  );
</script>

<button
  type="button"
  class={[
    'border-brand-dark pointer-events-auto relative flex h-38 w-full max-w-41.25 cursor-pointer flex-col justify-end rounded-2xl border-4 p-2.5 sm:h-56 sm:w-72 sm:max-w-none sm:rounded-3xl sm:border-[6px] sm:p-4',
    'shadow-[5px_5px_0px_var(--color-brand-dark)] transition-all hover:scale-105 active:scale-95 active:shadow-[2px_2px_0px_var(--color-brand-dark)] sm:shadow-[8px_8px_0px_var(--color-brand-dark)]',
    bgColor
  ]}
  style="transform: rotate({rotation});"
  {onclick}
  onmouseenter={() => audio.playHover()}
>
  <!-- Circular Top Icon -->
  <div
    class="border-brand-dark absolute -top-8 left-1/2 z-20 flex h-16 w-16 -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-3 bg-white shadow-[3px_3px_0_rgba(0,0,0,1)] transition-transform group-hover:-translate-y-2 sm:-top-12 sm:h-32 sm:w-32 sm:border-[6px] sm:shadow-[4px_4px_0_rgba(0,0,0,1)]"
  >
    <img
      src={icon}
      alt={Array.isArray(title) ? title.join(' ') : title}
      class="h-full w-full object-cover"
    />
  </div>

  <!-- Text Info -->
  <div class="text-center">
    <h2
      class="text-shadow-chunky mb-1 text-base leading-tight font-extrabold text-white uppercase sm:text-2xl sm:leading-none md:text-3xl"
    >
      {#each titleLines as line, i (i)}
        {line}{#if i < titleLines.length - 1}<br />{/if}
      {/each}
    </h2>
    <p
      class="line-clamp-2 px-1 text-[8.5px] leading-tight font-bold text-white uppercase drop-shadow-md sm:line-clamp-none sm:text-xs"
    >
      {subtitle}
    </p>
  </div>
</button>
