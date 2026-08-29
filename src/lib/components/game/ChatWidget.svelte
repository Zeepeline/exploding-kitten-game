<script lang="ts">
  import { gameStore } from '$lib/stores/game.svelte';

  const EMOTE_LIST = [
    'HAHAHA!',
    'AMPUN BANG!',
    'TIDAAAK!',
    'RASAKAN INI!',
    'MANTAP!',
    'UPS!',
    'SORRY YA!',
    'KARTU BUSUK!',
    'GA TAKUT!',
    'MINTA DONG!',
    'AWAS AJA!',
    'HMM...',
    'EZ!',
    'PANIK GA?',
    'TOLONG!',
    'NANGIS NIH!',
    'HOKI DOANG!',
    'BYE!',
    'GGWP!',
    'SABAR DULU!'
  ];

  let isOpen = $state(false);
  let activeTab = $state<'emotes' | 'chat'>('emotes');
  let messageText = $state('');
  let chatContainer: HTMLElement | undefined = $state();
  let hasUnread = $state(false);
  let previousMessageCount = $state(0);

  function toggleChat() {
    isOpen = !isOpen;
    if (isOpen) {
      hasUnread = false;
      if (activeTab === 'chat') scrollToBottom();
    }
  }

  function handleSendEmote(text: string) {
    gameStore.sendEmote(gameStore.localPlayer.id, text);
    isOpen = false;
  }

  function sendMessage() {
    if (!messageText.trim()) return;
    gameStore.sendChatMessage(messageText.trim());
    messageText = '';
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      sendMessage();
    }
  }

  function scrollToBottom() {
    setTimeout(() => {
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 50);
  }

  // Check for new online messages
  $effect(() => {
    if (gameStore.chatMessages.length > previousMessageCount) {
      if (!isOpen || activeTab !== 'chat') {
        hasUnread = true;
      } else {
        scrollToBottom();
      }
      previousMessageCount = gameStore.chatMessages.length;
    }
  });
</script>

<!-- Floating Chat & Emote Trigger (Bottom Left) -->
<div class="fixed bottom-4 left-4 z-50 md:bottom-6 md:left-6">
  <!-- Local Player Active Emote Bubble -->
  {#if gameStore.localPlayer?.activeEmote}
    <div
      class="animate-in fade-in zoom-in slide-in-from-bottom-2 pointer-events-none absolute bottom-full left-0 z-50 mb-3 origin-bottom-left duration-300"
    >
      <div
        class="border-brand-dark rounded-2xl rounded-bl-sm border-[3px] bg-white px-3 py-2 shadow-[3px_3px_0px_var(--color-brand-dark)] md:px-4 md:py-2.5"
      >
        <span
          class="text-brand-dark text-sm font-black whitespace-nowrap md:text-base"
          >{gameStore.localPlayer.activeEmote.text}</span
        >
      </div>
    </div>
  {/if}

  <!-- Trigger Button -->
  <button
    class="text-brand-dark border-brand-dark hover:bg-brand-offwhite relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-[3px] bg-white text-xl font-black shadow-[3px_3px_0px_var(--color-brand-dark)] transition-all hover:-translate-y-1 active:translate-y-0 active:shadow-none md:h-14 md:w-14 md:text-2xl"
    onclick={toggleChat}
    aria-label="Toggle Chat & Emotes"
    title="Chat & Emotes"
  >
    <span>💬</span>
    {#if hasUnread}
      <span
        class="bg-accent-red border-brand-dark absolute -top-1 -right-1 h-4 w-4 animate-bounce rounded-full border-2"
      ></span>
    {/if}
  </button>

  <!-- Unified Chat & Emotes Modal/Popover -->
  {#if isOpen}
    <div
      class="bg-brand-offwhite border-brand-dark animate-in slide-in-from-bottom-3 fade-in absolute bottom-full left-0 z-50 mb-3 flex w-80 flex-col overflow-hidden rounded-2xl border-4 shadow-[6px_6px_0px_var(--color-brand-dark)] duration-200 md:w-88"
    >
      <!-- Header with Tabs -->
      <div
        class="bg-brand-dark flex items-center justify-between px-3 py-2 text-white"
      >
        <div class="flex gap-1.5">
          <button
            class="rounded-lg px-3 py-1 text-xs font-black uppercase transition-all {activeTab ===
            'emotes'
              ? 'bg-accent-yellow text-brand-dark shadow-[1px_1px_0px_rgba(0,0,0,0.5)]'
              : 'text-gray-300 hover:text-white'}"
            onclick={() => (activeTab = 'emotes')}
          >
            Quick Emote
          </button>

          <button
            class="relative rounded-lg px-3 py-1 text-xs font-black uppercase transition-all {activeTab ===
            'chat'
              ? 'bg-accent-blue text-brand-dark shadow-[1px_1px_0px_rgba(0,0,0,0.5)]'
              : 'text-gray-300 hover:text-white'}"
            onclick={() => {
              activeTab = 'chat';
              hasUnread = false;
              scrollToBottom();
            }}
          >
            Live Chat
            {#if hasUnread && activeTab !== 'chat'}
              <span
                class="bg-accent-red absolute -top-1 -right-1 h-2.5 w-2.5 animate-ping rounded-full"
              ></span>
              <span
                class="bg-accent-red absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full"
              ></span>
            {/if}
          </button>
        </div>

        <button
          onclick={toggleChat}
          class="hover:text-accent-red rounded-md px-2 py-0.5 text-sm font-black text-white transition-colors"
          title="Tutup"
        >
          ✕
        </button>
      </div>

      <!-- TAB 1: Quick Emotes Grid -->
      {#if activeTab === 'emotes'}
        <div
          class="bg-brand-offwhite grid max-h-72 grid-cols-2 gap-2 overflow-y-auto p-3"
        >
          {#each EMOTE_LIST as emote (emote)}
            <button
              class="text-brand-dark hover:bg-accent-yellow border-brand-dark cursor-pointer truncate rounded-xl border-2 bg-white px-2.5 py-2 text-left text-xs font-black whitespace-nowrap shadow-[2px_2px_0px_rgba(0,0,0,0.15)] transition-all active:scale-95"
              onclick={() => handleSendEmote(emote)}
            >
              {emote}
            </button>
          {/each}
        </div>
      {/if}

      <!-- TAB 2: Live Chat (All Modes) -->
      {#if activeTab === 'chat'}
        <!-- Messages Area -->
        <div
          bind:this={chatContainer}
          class="flex h-64 flex-col gap-2 overflow-y-auto bg-white p-3"
        >
          {#if gameStore.chatMessages.length === 0}
            <div class="text-brand-gray my-auto text-center text-xs italic">
              Belum ada pesan. Ketik pesan untuk mengobrol!
            </div>
          {:else}
            {#each gameStore.chatMessages as msg, i (msg.timestamp + '_' + i)}
              {@const isMe =
                msg.senderId === gameStore.localPlayerId ||
                msg.senderId === gameStore.localPlayer?.id}
              <div
                class="flex flex-col {isMe
                  ? 'items-end'
                  : 'items-start'} max-w-[85%] {isMe
                  ? 'self-end'
                  : 'self-start'}"
              >
                <span class="text-brand-gray mb-0.5 px-1 text-[10px] font-bold"
                  >{msg.senderName}</span
                >
                <div
                  class="rounded-xl px-3 py-1.5 {isMe
                    ? 'bg-accent-blue text-brand-dark border-brand-dark rounded-tr-sm border-2 shadow-xs'
                    : 'bg-brand-offwhite border-brand-dark text-brand-dark rounded-tl-sm border-2 shadow-xs'}"
                >
                  <p class="text-xs font-semibold wrap-break-word">
                    {msg.text}
                  </p>
                </div>
              </div>
            {/each}
          {/if}
        </div>

        <!-- Input Area -->
        <div
          class="bg-brand-offwhite border-brand-dark flex gap-2 border-t-3 p-2.5"
        >
          <input
            type="text"
            bind:value={messageText}
            onkeydown={handleKeydown}
            placeholder="Ketik pesan..."
            class="border-brand-dark focus:ring-accent-blue flex-1 rounded-lg border-2 bg-white px-3 py-1.5 text-xs font-bold focus:ring-2 focus:outline-none"
          />
          <button
            onclick={sendMessage}
            class="bg-brand-dark border-brand-dark cursor-pointer rounded-lg border-2 px-3 py-1.5 text-xs font-black text-white hover:bg-neutral-800 active:scale-95 disabled:opacity-50"
            disabled={!messageText.trim()}
          >
            Kirim
          </button>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  div::-webkit-scrollbar {
    width: 5px;
  }
  div::-webkit-scrollbar-track {
    background: transparent;
  }
  div::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 10px;
  }
</style>
