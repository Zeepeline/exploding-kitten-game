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

      <div class="bg-white border-4 border-brand-dark rounded-2xl p-6 md:p-8 relative">
        <h2 class="text-3xl md:text-4xl font-extrabold text-accent-red uppercase tracking-wide mb-6 border-b-4 border-dashed border-brand-dark pb-4 -rotate-1 inline-block">Cara Bermain</h2>

        <div class="space-y-6 text-brand-dark font-medium text-lg leading-relaxed">
          
          <div class="flex gap-4 items-start">
            <div class="text-4xl">💣</div>
            <div>
              <h3 class="font-bold text-xl uppercase mb-1">Inti Permainan</h3>
              <p>Tarik kartu di akhir giliranmu. Jika kamu menarik <strong>Exploding Kitten</strong>, kamu <strong class="text-accent-red">MELEDAK</strong> dan kalah dari permainan!</p>
            </div>
          </div>

          <div class="flex gap-4 items-start">
            <div class="text-4xl">🛠️</div>
            <div>
              <h3 class="font-bold text-xl uppercase mb-1">Kartu Defuse</h3>
              <p>Jika kamu meledak, kamu bisa menggunakan kartu <strong>Defuse</strong> (Penjinak) untuk selamat dan menaruh kembali bom tersebut di dalam tumpukan kartu.</p>
            </div>
          </div>

          <div class="flex gap-4 items-start">
            <div class="text-4xl">🃏</div>
            <div>
              <h3 class="font-bold text-xl uppercase mb-1">Kartu Aksi</h3>
              <p>Mainkan kartu-kartu lain dari tanganmu untuk menyelamatkan diri, seperti:</p>
              <ul class="list-disc pl-5 mt-2 space-y-1 font-bold text-base">
                <li><span class="text-accent-blue">Attack:</span> Akhiri giliranmu tanpa menarik kartu dan paksa pemain berikutnya menarik 2 kartu!</li>
                <li><span class="text-accent-blue">Skip:</span> Akhiri giliranmu tanpa menarik kartu.</li>
                <li><span class="text-accent-blue">See the Future:</span> Intip 3 kartu teratas.</li>
                <li><span class="text-accent-blue">Shuffle:</span> Acak tumpukan kartu jika kamu merasa bom ada di atas.</li>
                <li><span class="text-accent-blue">Nope:</span> Batalkan aksi apa pun dari pemain lain (kecuali Defuse / Exploding Kitten).</li>
              </ul>
            </div>
          </div>

          <div class="flex gap-4 items-start">
            <div class="text-4xl">🏆</div>
            <div>
              <h3 class="font-bold text-xl uppercase mb-1">Kemenangan</h3>
              <p>Pemain terakhir yang tidak meledak adalah <strong class="text-accent-yellow bg-brand-dark px-2 py-0.5 rounded-lg">Pemenangnya!</strong></p>
            </div>
          </div>

        </div>
      </div>

    </div>
  </div>
{/if}
