import { addDays, monthName } from '@/lib/format';

/** Días por página en la tira de días: una semana. */
export const DAYS_PER_PAGE = 7;

/**
 * Fechas desde hoy hasta el último día de la ventana de reserva, en páginas de `size`.
 * La última página siempre va llena: muestra los últimos `size` días aunque repita algunos de la anterior.
 */
export function dayPages(today: string, days: number, size = DAYS_PER_PAGE): string[][] {
  const dates = Array.from({ length: days + 1 }, (_, i) => addDays(today, i));
  const pages: string[][] = [];
  for (let i = 0; i < dates.length; i += size) {
    pages.push(i + size > dates.length ? dates.slice(Math.max(0, dates.length - size)) : dates.slice(i, i + size));
  }
  return pages;
}

/** Página donde cae una fecha (0 si no está en ninguna). */
export function pageOf(pages: string[][], date: string): number {
  return Math.max(
    0,
    pages.findIndex((page) => page.includes(date)),
  );
}

/** "diciembre" o "diciembre – enero" si la página cruza de mes. */
export function pageMonths(page: string[]): string {
  const first = monthName(page[0]);
  const last = monthName(page[page.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}
