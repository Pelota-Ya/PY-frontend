'use client';

import { useQuery } from '@tanstack/react-query';
import { availabilityService, bookingsService, clubsService } from '@/lib/services/public.service';

export const useClub = (slug: string) => useQuery({ queryKey: ['club', slug], queryFn: () => clubsService.get(slug) });

export const useAvailability = (slug: string, date: string | null, sport: string | null) =>
  useQuery({
    queryKey: ['availability', slug, date, sport],
    queryFn: ({ signal }) => availabilityService.day(slug, date!, sport ?? undefined, signal),
    enabled: Boolean(date),
    // Al cambiar de día se ve la grilla anterior atenuada; al cambiar de deporte no (es otra grilla: va el skeleton).
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[3] === sport ? prev : undefined),
    refetchOnWindowFocus: true,
  });

/** Mientras espera la confirmación del club, se refresca sola para mostrar la respuesta sin recargar. */
export const useBooking = (token: string) =>
  useQuery({
    queryKey: ['booking', token],
    queryFn: () => bookingsService.get(token),
    refetchInterval: (q) => (q.state.data?.status === 'pending_approval' ? 30_000 : false),
  });
