'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { expectsBooking, forgetBookingHint, loadBookingHint, saveBookingHint } from '@/lib/booking-hint';
import { forgetPlayer, savePlayer } from '@/lib/remember-player';
import { playerService } from '@/lib/services/player.service';
import type { PlayerSession } from '@/lib/types/player';

const KEY = ['player'];
export const PLAYER_BOOKINGS_KEY = ['player-bookings'];
/** Token del turno que se acaba de reservar en esta pestaña: solo ese se suma a la cuenta. */
export const JUST_BOOKED_KEY = 'py_just_booked';

const noChanges = () => () => {};

export const playerBookingsQuery = {
  queryKey: PLAYER_BOOKINGS_KEY,
  queryFn: async () => {
    const list = await playerService.bookings();
    saveBookingHint(list.bookings);
    return list;
  },
};

/** Los turnos de la cuenta. Sin sesión no pide nada. */
export function usePlayerBookings() {
  const { player, isFirstLoad } = usePlayer();
  const { data, isLoading } = useQuery({ ...playerBookingsQuery, enabled: !!player });
  const hint = useSyncExternalStore(noChanges, loadBookingHint, () => null);
  return {
    data: player ? data : undefined,
    /** Todavía cargan, pero la última vez había un turno por jugar (con `slug`, en ese club). */
    expects: (slug?: string) => (isFirstLoad || isLoading) && expectsBooking(hint, slug),
  };
}

/** La cuenta del jugador, si entró. Si la API no responde se sigue sin cuenta: reservar no depende de esto. */
export function usePlayer() {
  const client = useQueryClient();
  // Lo que está en un Suspense se hidrata después y la sesión puede haber llegado antes: hasta ahí, igual que el server.
  const hydrated = useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
  const {
    data,
    error,
    failureCount,
    refetch,
    isLoading: isPending,
  } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const session = await playerService.me();
      if (!session.player) forgetBookingHint(); // Sesión vencida: no hay turno que esperar.
      return session;
    },
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: 'always', // En otra pestaña pudo salir o entrar con otra cuenta.
  });

  const isLoading = !hydrated || isPending;

  /**
   * Guarda la sesión que devolvió la API y pisa lo recordado en el navegador, que puede ser de otra persona.
   * `knownPhone`: celular a recordar si la cuenta todavía no tiene uno.
   */
  async function setSession(session: PlayerSession, knownPhone?: string) {
    // Un `me` que salió antes traería la sesión anterior y pisaría esta.
    await client.cancelQueries({ queryKey: KEY });
    client.setQueryData(KEY, session);
    client.removeQueries({ queryKey: PLAYER_BOOKINGS_KEY }); // Pueden ser de otra persona.
    forgetBookingHint();
    const p = session.player;
    const phone = p?.phone ?? knownPhone;
    if (p && phone) savePlayer({ name: p.name, phone });
    else forgetPlayer();
  }

  return {
    player: (hydrated && data?.player) || null,
    isLoading,
    /** No se pudo saber si hay cuenta (sin conexión): Tu cuenta lo dice y deja reintentar. */
    failed: !!error && !data,
    refetch,
    /** Todavía no se sabe si hay cuenta. Si el primer intento falla deja de esperar, y la pantalla sigue sin cuenta. */
    isFirstLoad: isLoading && failureCount === 0,
    setSession,
    logout: async () => setSession(await playerService.logout()),
  };
}
