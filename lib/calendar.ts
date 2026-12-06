import { courtLabel } from '@/lib/format';
import type { PublicBooking } from '@/lib/types/public';

const icsDate = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const esc = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`);

/** Archivo .ics para agendar el turno (las horas van en UTC; cada calendario las muestra en su zona). */
export function bookingIcs(b: PublicBooking): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cancha Ya//ES',
    'BEGIN:VEVENT',
    `UID:${b.code ?? b.startsAt}@canchaya.com.ar`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(b.startsAt)}`,
    `DTEND:${icsDate(b.endsAt)}`,
    `SUMMARY:${esc(`${courtLabel(b)} · ${b.club.name}`)}`,
    `LOCATION:${esc(b.club.address)}`,
    `DESCRIPTION:${esc(`Código ${b.code ?? ''}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
