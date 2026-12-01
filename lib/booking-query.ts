import { localDate } from '@/lib/format';

/**
 * Query de la selección del jugador, siempre COMPLETA. El selector usa valores por defecto (hoy, primer deporte)
 * que no están en la URL: si no se escriben, la pantalla de confirmación no puede encontrar el turno.
 */
export function bookingQuery(s: { sport: string; date: string; time: string; court: string }): string {
  return new URLSearchParams({ deporte: s.sport, fecha: s.date, hora: s.time, cancha: s.court }).toString();
}

/** Día calendario del turno en la zona del club. La hora elegida manda (no un `fecha` que podría no coincidir). */
export function dayOfSlot(time: string, timezone: string): string {
  return localDate(time, timezone);
}
