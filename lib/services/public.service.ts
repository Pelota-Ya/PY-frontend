import { api } from '@/lib/api-client';
import type { CreatedBooking, DayAvailability, DirectoryClub, PublicBooking, PublicClub } from '@/lib/types/public';
import type { VisitBatch } from '@/lib/types/visits';

const enc = encodeURIComponent;

export const clubsService = {
  /** Landing: viene en otro orden en cada pedido y con los horarios libres de ahora, así que nunca se cachea. */
  list: () => api<{ clubs: DirectoryClub[] }>('/public/clubs', { cache: 'no-store' }),
  /** Perfil del club: cambia poco, se cachea 60 s en el server. */
  get: (slug: string) =>
    api<PublicClub>(`/public/clubs/${enc(slug)}`, { next: { revalidate: 60 } })
      // Next puede servir primero un perfil guardado antes de que la API mandara fotos: sin esto la página se rompe.
      .then((c) => ({ ...c, photos: c.photos ?? [] })),
};

export const availabilityService = {
  /** Disponibilidad: nunca cacheada (cambia a cada reserva). */
  day: (slug: string, date: string, sport?: string, signal?: AbortSignal) => {
    const qs = new URLSearchParams({ date, ...(sport ? { sport } : {}) });
    return api<DayAvailability>(`/public/clubs/${enc(slug)}/availability?${qs}`, { cache: 'no-store', signal });
  },
};

export const visitsService = {
  /** Métricas anónimas (ver lib/track.ts). `keepalive`: sale aunque la persona cierre la página. */
  record: (slug: string, body: VisitBatch) =>
    api<unknown>(`/public/clubs/${enc(slug)}/visit-events`, {
      method: 'POST',
      body: JSON.stringify(body),
      keepalive: true,
    }),
};

export const bookingsService = {
  create: (
    slug: string,
    body: {
      courtId: string;
      startsAt: string;
      name: string;
      phone: string;
      turnstileToken: string;
      /** "Quiero este horario todas las semanas": el pedido le llega al club, que lo aprueba o no. */
      wantsRecurring: boolean;
    },
  ) => api<CreatedBooking>(`/public/clubs/${enc(slug)}/bookings`, { method: 'POST', body: JSON.stringify(body) }),
  get: (token: string) => api<PublicBooking>(`/public/bookings/${enc(token)}`, { cache: 'no-store' }),
  cancel: (token: string) => api<PublicBooking>(`/public/bookings/${enc(token)}/cancel`, { method: 'POST' }),
};
