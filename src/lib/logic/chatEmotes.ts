import type PartySocket from 'partysocket';
import type { ChatMessage, GameState } from '../types/game';

export interface EmoteContext {
  state: GameState;
  socket: PartySocket | null;
}

/**
 * Mengirim emote teks untuk seorang pemain (dan sinkronisasi via WebSocket jika online).
 */
export function sendPlayerEmote(
  playerId: string,
  text: string,
  ctx: EmoteContext
) {
  const { state, socket } = ctx;
  if (state.gameMode === 'online') {
    socket?.send(
      JSON.stringify({
        type: 'SEND_EMOTE',
        playerId,
        actionData: { text }
      })
    );
  }

  const player = state.players.find((p) => p.id === playerId);
  if (player) {
    player.activeEmote = { text, expiresAt: Date.now() + 3000 };
    setTimeout(() => {
      if (player.activeEmote?.text === text) {
        player.activeEmote = undefined;
      }
    }, 3000);
  }
}

/**
 * Mengirim pesan chat (online ke server, offline/solo/hotseat ke local state).
 */
export function sendOnlineChatMessage(
  text: string,
  localPlayerId: string | null,
  state: GameState,
  socket: PartySocket | null,
  chatMessages: ChatMessage[],
  sendEmote?: (playerId: string, text: string) => void
) {
  const me =
    state.players.find((p) => p.id === localPlayerId) ||
    state.players.find((p) => !p.isBot) ||
    state.players[state.currentPlayerIndex];

  if (!me) return;

  const newMsg: ChatMessage = {
    senderId: me.id,
    senderName: me.name,
    text,
    timestamp: Date.now()
  };

  if (state.gameMode === 'online' && socket) {
    socket.send(
      JSON.stringify({
        type: 'CHAT_MESSAGE',
        senderId: me.id,
        senderName: me.name,
        text
      })
    );
  } else {
    // Mode Solo / Hotseat: Masukkan langsung ke chat lokal dan beri respon emote / chat
    chatMessages.push(newMsg);
    if (sendEmote) {
      sendEmote(me.id, text);
    }

    // Bot respon interaktif sesekali
    const bots = state.players.filter((p) => p.isAlive && p.isBot);
    if (bots.length > 0 && Math.random() > 0.4) {
      const responder = bots[Math.floor(Math.random() * bots.length)];
      const botReplies = [
        'Hehe, siap-siap!',
        'Awas bom meledak!',
        'Jangan sombong dulu!',
        'Tunggu giliranku!',
        'Haha seru banget!',
        'Defuse-ku masih banyak loh!',
        'Waduh panik nih!'
      ];
      const reply = botReplies[Math.floor(Math.random() * botReplies.length)];
      setTimeout(
        () => {
          chatMessages.push({
            senderId: responder.id,
            senderName: responder.name,
            text: reply,
            timestamp: Date.now()
          });
          if (sendEmote) {
            sendEmote(responder.id, reply);
          }
        },
        1000 + Math.random() * 1500
      );
    }
  }
}
