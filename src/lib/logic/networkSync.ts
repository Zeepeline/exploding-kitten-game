import PartySocket from 'partysocket';
import type { ChatMessage, GameState } from '../types/game';

export interface NetworkContext {
  onChatMessage: (msg: ChatMessage) => void;
  onSyncState: (newState: GameState, oldState: GameState) => void;
}

/**
 * Menginisialisasi koneksi PartySocket untuk multiplayer online.
 */
export function setupOnlineSocket(
  roomId: string,
  onMessage: (data: Record<string, unknown>) => void
): PartySocket {
  const socket = new PartySocket({
    host: 'exploding-kittens-party.irmintul.workers.dev',
    party: 'game-server',
    room: roomId
  });

  socket.addEventListener('message', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage(data);
    } catch (err) {
      console.error('Error parsing socket message:', err);
    }
  });

  return socket;
}
