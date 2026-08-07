<script lang="ts">
  import { audio } from '$lib/utils/audio';

  let { isOpen, onClose } = $props<{
    isOpen: boolean;
    onClose: () => void;
  }>();

  function handleClose() {
    audio.playHover();
    onClose();
  }
</script>

{#if isOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div 
    class="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    onclick={handleClose}
  >
    <div 
      class="bg-brand-offwhite border-chunky-lg rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-chunky-xl relative p-6 md:p-8"
      onclick={(e) => e.stopPropagation()}
      style="background-image: radial-gradient(var(--color-brand-dark) 1px, transparent 1px); background-size: 20px 20px;"
    >
      
      <button 
        class="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-10 bg-white border-[3px] border-brand-dark rounded-full font-black text-xl flex items-center justify-center hover:bg-accent-red hover:text-white transition-all shadow-[2px_2px_0px_var(--color-brand-dark)] z-10"
        onclick={handleClose}
        title="Tutup"
      >
        ✕
      </button>

      <div class="bg-white border-4 border-brand-dark rounded-2xl p-4 md:p-6 relative w-full h-[80vh] flex flex-col">
        <h2 class="text-2xl md:text-3xl font-extrabold text-brand-dark uppercase tracking-wide mb-4">Panduan Resmi</h2>
        <div class="flex-grow w-full rounded-xl overflow-hidden border-2 border-brand-dark bg-gray-100 flex items-center justify-center relative">
          <!-- Fallback text while loading or if PDF viewer is not supported -->
          <div class="absolute text-brand-dark font-bold text-center p-4 z-0">
            <p>Memuat PDF...</p>
            <p class="text-sm mt-2 font-normal">Jika PDF tidak muncul, <a href="https://cdn.shopify.com/s/files/1/0345/9180/1483/files/EKG-NSFW_Instructions_20OCT23.pdf" target="_blank" rel="noopener noreferrer" class="text-accent-blue underline">klik di sini untuk mengunduh</a>.</p>
          </div>
          
          <iframe 
            src="https://cdn.shopify.com/s/files/1/0345/9180/1483/files/EKG-NSFW_Instructions_20OCT23.pdf" 
            title="Exploding Kittens Instructions"
            class="w-full h-full relative z-10"
            frameborder="0"
          ></iframe>
        </div>
      </div>

    </div>
  </div>
{/if}
