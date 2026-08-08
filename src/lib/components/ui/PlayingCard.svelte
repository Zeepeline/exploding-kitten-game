<script lang="ts">
  import { getCardImage } from '$lib/utils/card';

  let {
    type,
    isBack = false,
    class: customClass = '',
    alt = '',
    draggable = false,
    onclick
  }: {
    type?: string;
    isBack?: boolean;
    class?: string;
    alt?: string;
    draggable?: boolean;
    onclick?: (e: MouseEvent) => void;
  } = $props();

  const src = $derived(isBack ? '/cards/card_back.png' : type ? getCardImage(type) : '/cards/back.jpg');
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<img 
  {src} 
  alt={alt || type || 'card'}
  class="
    object-cover shrink-0 bg-white
    {customClass}
  "
  {draggable}
  {onclick}
/>
