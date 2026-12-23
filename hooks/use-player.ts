'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { forgetPlayer, savePlayer } from '@/lib/remember-player';
import { playerService } from '@/lib/services/player.service';
import type { PlayerSession } from '@/lib/types/player';

const KEY = ['player'];
export const PLAYER_BOOKINGS_KEY = ['player-bookings'];
/** Token del turno que se acaba de reservar en esta pestaña: solo ese se suma a la cuenta. */
export const JUST_BOOKED_KEY = 'py_just_booked';

/** La cuenta del jugador, si entró. Si la API no responde se sigue sin cuenta: reservar no depende de esto. */
export function usePlayer() {
  const client = useQueryClient();
  const { data, isLoading, failureCount } = useQuery({
    queryKey: KEY,
    queryFn: playerService.me,
    staleTime: 5 * 60_000,
  });

  /**
   * Guarda la sesión que devolvió la API y pisa lo recordado en el navegador, que puede ser de otra persona.
   * `knownPhone`: celular a recordar si la cuenta todavía no tiene uno.
   */
  async function setSession(session: PlayerSession, knownPhone?: string) {
    // Un `me` que salió antes traería la sesión anterior y pisaría esta.
    await client.cancelQueries({ queryKey: KEY });
    client.setQueryData(KEY, session);
    client.removeQueries({ queryKey: PLAYER_BOOKINGS_KEY }); // Pueden ser de otra persona.
    const p = session.player;
    const phone = p?.phone ?? knownPhone;
    if (p && phone) savePlayer({ name: p.name, phone });
    else forgetPlayer();
  }

  return {
    player: data?.player ?? null,
    isLoading,
    /** Todavía no se sabe si hay cuenta. Si el primer intento falla deja de esperar, y la pantalla sigue sin cuenta. */
    isFirstLoad: isLoading && failureCount === 0,
    setSession,
    logout: async () => setSession(await playerService.logout()),
  };
}
