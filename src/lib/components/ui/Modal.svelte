<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    isOpen = true,
    class: customClass = '',
    backdropClass = 'bg-black/80 backdrop-blur-sm',
    zIndex = 'z-100',
    onclose,
    children
  }: {
    isOpen?: boolean;
    class?: string;
    backdropClass?: string;
    zIndex?: string;
    onclose?: () => void;
    children: Snippet;
  } = $props();

  function handleBackdropClick() {
    if (onclose) {
      onclose();
    }
  }
</script>

{#if isOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div 
    class="fixed inset-0 {zIndex} flex items-center justify-center {backdropClass} p-4 md:p-6 animate-in fade-in duration-200"
    onclick={handleBackdropClick}
  >
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div 
      class="bg-brand-offwhite border-chunky-lg rounded-3xl md:rounded-4xl shadow-[16px_16px_0px_rgba(0,0,0,0.6)] relative overflow-x-hidden overflow-y-auto max-h-full w-full flex flex-col {customClass}"
      onclick={(e) => e.stopPropagation()}
    >
      {@render children()}
    </div>
  </div>
{/if}
