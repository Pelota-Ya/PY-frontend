import type { DayAvailability, PublicBooking } from '@/lib/types/public';

const priceFmt = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

/** $38.000 */
export function formatPrice(n: number): string {
  return priceFmt.format(n).replace(/\s/g, '');
}

/** 21:00 en la zona del club. */
export function formatTime(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(iso),
  );
}

/** Hora local (0–23) de un instante en la zona del club. */
export function localHour(iso: string, tz: string): number {
  return (
    Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(new Date(iso))) %
    24
  );
}

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function parts(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, dow };
}

/** Día de la semana (0 = domingo) de una fecha de calendario (YYYY-MM-DD). */
export const weekdayOf = (date: string) => parts(date).dow;

/** Para fechas de calendario (YYYY-MM-DD), sin zona. `weekday` ("mar") solo para casilleros donde no entra el largo. */
export function dayParts(date: string) {
  const { m, d, dow } = parts(date);
  return { weekday: WEEKDAYS[dow], weekdayLong: WEEKDAYS_LONG[dow], day: d, month: m };
}

/** "diciembre" */
export function monthName(date: string): string {
  return MONTHS[parts(date).m - 1];
}

/** "martes 1/12": el día va entero, porque "mar" se confunde con marzo. */
export function formatDayShort(date: string): string {
  const { weekdayLong, day, month } = dayParts(date);
  return `${weekdayLong} ${day}/${month}`;
}

/** "martes 1 de diciembre" */
export function formatDayLong(date: string): string {
  const { m, d, dow } = parts(date);
  return `${WEEKDAYS_LONG[dow]} ${d} de ${MONTHS[m - 1]}`;
}

/** Fecha local YYYY-MM-DD de un instante en la zona del club. */
export function localDate(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(iso),
  );
}

export function addDays(date: string, n: number): string {
  const { y, m, d } = parts(date);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** "Hoy", "Mañana" o "Martes 1/12", según qué día es ahora en el club. */
export function relativeDay(iso: string, tz: string, now = new Date()): string {
  const date = localDate(iso, tz);
  const today = localDate(now.toISOString(), tz);
  if (date === today) return 'Hoy';
  if (date === addDays(today, 1)) return 'Mañana';
  return capitalize(formatDayShort(date));
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type Period = 'Madrugada' | 'Mañana' | 'Tarde' | 'Noche';
export function periodOf(iso: string, tz: string): Period {
  const h = localHour(iso, tz);
  if (h < 5) return 'Madrugada';
  if (h < 13) return 'Mañana';
  if (h >= 13 && h < 19) return 'Tarde';
  return 'Noche';
}

/** Un horario de la grilla del jugador: junta todas las canchas del deporte que empiezan a la misma hora. */
export interface TimeOption {
  startsAt: string;
  period: Period;
  /** Canchas libres a esa hora, en el orden del club. */
  free: { courtId: string; courtName: string; endsAt: string; price: number }[];
  /** Canchas que a esa hora están reservadas o bloqueadas por el club: se muestran en gris. */
  taken: { courtId: string; courtName: string }[];
  /** Ninguna libre online, pero alguna está libre y empieza muy encima de la hora: "Llamá al club". */
  soon: boolean;
  minPrice: number;
}

/**
 * Horarios con sus canchas libres. `chooseCourt` false: el club asigna la primera libre, así que el precio a mostrar
 * es el de esa cancha y no el más barato (que el jugador no puede elegir).
 */
export function groupByTime(day: DayAvailability, chooseCourt = true): TimeOption[] {
  const map = new Map<string, TimeOption>();
  for (const court of day.courts) {
    for (const s of court.slots) {
      const opt =
        map.get(s.startsAt) ??
        ({
          startsAt: s.startsAt,
          period: periodOf(s.startsAt, day.timezone),
          free: [],
          taken: [],
          soon: false,
          minPrice: s.price,
        } satisfies TimeOption);
      opt.minPrice = Math.min(opt.minPrice, s.price);
      if (s.available) opt.free.push({ courtId: court.id, courtName: court.name, endsAt: s.endsAt, price: s.price });
      else if (s.unavailable === 'too_soon') opt.soon = true;
      else if (s.unavailable !== 'past') opt.taken.push({ courtId: court.id, courtName: court.name });
      map.set(s.startsAt, opt);
    }
  }
  return [...map.values()]
    .map((o) => (chooseCourt || !o.free[0] ? o : { ...o, minPrice: o.free[0].price }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** "60 min", "90 min" (como en los diseños). */
export function formatDuration(minutes: number): string {
  return `${minutes} min`;
}

/** Cómo se nombra el turno ante el jugador: la cancha, o el deporte si el club asigna la cancha él. */
export const courtLabel = (b: PublicBooking) => (b.club.playersChooseCourt ? b.court.name : b.court.sportName);
