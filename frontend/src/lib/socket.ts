import { io, Socket } from 'socket.io-client';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export const socket: Socket = io(BACKEND_URL, {
  autoConnect: false, // Wait for manual activation in store selection or hook
});
