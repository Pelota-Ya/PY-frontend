import { bookingIcs } from '@/lib/calendar';
import { courtLabel, formatDayShort, formatTime, localDate } from '@/lib/format';
import type { PublicBooking } from '@/lib/types/public';

/** WhatsApp con el turno escrito, para mandárselo al equipo. */
export function shareHref(b: PublicBooking): string {
  const tz = b.club.timezone;
  const when = `${formatDayShort(localDate(b.startsAt, tz))} ${formatTime(b.startsAt, tz)}`;
  const text = `Reservé ${courtLabel(b)} en ${b.club.name} · ${when}. ¡Nos vemos!`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export const mapsHref = (b: PublicBooking) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.club.address)}`;

/** Baja el turno como archivo de calendario. */
export function downloadIcs(b: PublicBooking) {
  const url = URL.createObjectURL(new Blob([bookingIcs(b)], { type: 'text/calendar' }));
  Object.assign(document.createElement('a'), { href: url, download: `turno-${b.code ?? 'cancha'}.ics` }).click();
  URL.revokeObjectURL(url);
}
