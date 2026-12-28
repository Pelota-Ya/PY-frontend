import { nextBooking, splitBookings } from '@/lib/booking-status';
import type { PlayerBooking } from '@/lib/types/player';

// Dónde y cuándo son los turnos por jugar, SOLO en este navegador: guarda el lugar de la tarjeta mientras cargan.
const KEY = 'py:upcoming';

export function saveBookingHint(bookings: PlayerBooking[]): void {
  const hint = splitBookings(bookings).upcoming.map(({ status, startsAt, endsAt, club }) => ({
    status,
    startsAt,
    endsAt,
    club: { slug: club.slug },
  }));
  try {
    window.localStorage.setItem(KEY, JSON.stringify(hint));
  } catch {
    /* modo privado o storage bloqueado: no pasa nada */
  }
}

export function loadBookingHint(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function forgetBookingHint(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
}

/** ¿Va a aparecer la tarjeta del próximo turno? Con `slug`, la de ese club. */
export function expectsBooking(hint: string | null, slug?: string, now = new Date()): boolean {
  try {
    return !!nextBooking(JSON.parse(hint ?? '[]'), slug, now);
  } catch {
    return false;
  }
}
