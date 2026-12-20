import { api } from '@/lib/api-client';
import type { PlayerSession } from '@/lib/types/player';

// Pasa por esta misma web (`app/api/player`), no directo a la API: así Safari no borra la sesión a los 7 días.
// `keepalive`: guardar los datos después de reservar termina aunque la persona cierre la pestaña.
const send = (method: 'POST' | 'PATCH', path: string, body: object = {}) =>
  api<PlayerSession>(`/api/player/${path}`, {
    baseUrl: '',
    method,
    keepalive: true,
    body: JSON.stringify(body),
  });

export const playerService = {
  me: () => api<PlayerSession>('/api/player/me', { baseUrl: '' }),
  google: (credential: string) => send('POST', 'google', { credential }),
  register: (body: { name: string; email: string; password: string }) => send('POST', 'register', body),
  login: (body: { email: string; password: string }) => send('POST', 'login', body),
  logout: () => send('POST', 'logout'),
  update: (body: { name: string; phone: string }) => send('PATCH', 'me', body),
};
