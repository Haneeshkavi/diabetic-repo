import { io, Socket } from 'socket.io-client';

const URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

export const socket: Socket = io(URL, {
  autoConnect: false, // Handled carefully by SocketContext post-auth
  withCredentials: true, // Emits backend domain cookies automatically on handshake
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});
