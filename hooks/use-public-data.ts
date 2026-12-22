'use client';

import { useQuery } from '@tanstack/react-query';
import { availabilityService, bookingsService, clubsService } from '@/lib/services/public.service';
import type { DayAvailability, PublicClub } from '@/lib/types/public';

/**
 * `initial`: el club que ya dibujó el server. El server lo cachea 60 s, así que igual se pide de nuevo al abrir
 * (`initialDataUpdatedAt: 0`): un cambio del club (por ejemplo, dejar elegir la cancha) se ve enseguida.
 */
export const useClub = (slug: string, initial?: PublicClub) =>
  useQuery({
    queryKey: ['club', slug],
    queryFn: () => clubsService.get(slug),
    initialData: initial,
    initialDataUpdatedAt: initial ? 0 : undefined,
  });

/** `initial`: lo que ya trajo el server para ese mismo día y deporte (el primer dibujo sale sin skeleton). */
export const useAvailability = (
  slug: string,
  date: string | null,
  sport: string | null,
  initial?: { date: string; sport: string; data: DayAvailability },
) =>
  useQuery({
    queryKey: ['availability', slug, date, sport],
    queryFn: ({ signal }) => availabilityService.day(slug, date!, sport ?? undefined, signal),
    enabled: Boolean(date),
    initialData: initial && initial.date === date && initial.sport === sport ? initial.data : undefined,
    // Sin datos de reemplazo: al cambiar de día o de deporte va el skeleton, no la grilla anterior atenuada (con sol no
    // se distinguía y se podía tocar un horario del día equivocado).
    refetchOnWindowFocus: true,
  });

/** Mientras espera la confirmación del club, se refresca sola para mostrar la respuesta sin recargar. */
export const useBooking = (token: string) =>
  useQuery({
    queryKey: ['booking', token],
    queryFn: () => bookingsService.get(token),
    refetchInterval: (q) => (q.state.data?.status === 'pending_approval' ? 30_000 : false),
  });
