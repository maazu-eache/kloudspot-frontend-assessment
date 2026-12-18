import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL;

export function createCrowdSocket(token) {
  return io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    auth: token ? { token } : undefined,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1500,
  });
}
