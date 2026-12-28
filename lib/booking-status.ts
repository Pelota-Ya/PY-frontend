import type { PublicBooking } from '@/lib/types/public';

export type BookingScreen = 'confirmed' | 'pending' | 'cancelled' | 'club-cancelled' | 'expired';

/**
 * Qué pantalla le toca a la reserva del jugador. "Cancelaste" solo si la canceló él: si la rechazó o la canceló el
 * club, o venció sin confirmar, se lo decimos así.
 */
export function bookingScreen(b: Pick<PublicBooking, 'status' | 'cancelReason' | 'cancelledBy'>): BookingScreen {
  if (b.status === 'pending_approval') return 'pending';
  if (b.status !== 'cancelled') return 'confirmed';
  if (b.cancelReason === 'approval_expired') return 'expired';
  return b.cancelledBy === 'customer' ? 'cancelled' : 'club-cancelled';
}

/**
 * ¿Puede cancelarla desde el link? Una pendiente, siempre (todavía no es un turno confirmado).
 * Una confirmada, hasta el límite de la política del club.
 */
export function canCancelOnline(b: Pick<PublicBooking, 'status' | 'cancellableUntil'>, now = new Date()): boolean {
  if (b.status === 'pending_approval') return true;
  return b.status === 'confirmed' && now < new Date(b.cancellableUntil);
}

/** Separa los turnos de la cuenta: por jugar (el más próximo primero) y anteriores, que incluye los cancelados. */
export function splitBookings<T extends Pick<PublicBooking, 'status' | 'startsAt' | 'endsAt'>>(
  bookings: T[],
  now = new Date(),
): { upcoming: T[]; past: T[] } {
  const isUpcoming = (b: T) =>
    (b.status === 'confirmed' || b.status === 'pending_approval') && new Date(b.endsAt) > now;
  const byStart = (a: T, b: T) => Date.parse(a.startsAt) - Date.parse(b.startsAt);
  return {
    upcoming: bookings.filter(isUpcoming).sort(byStart),
    past: bookings.filter((b) => !isUpcoming(b)).sort((a, b) => byStart(b, a)),
  };
}

/** El próximo turno que todavía no empezó. Con `slug`, solo entre los de ese club. */
export function nextBooking<T extends Pick<PublicBooking, 'status' | 'startsAt' | 'endsAt' | 'club'>>(
  bookings: T[],
  slug?: string,
  now = new Date(),
): T | undefined {
  return splitBookings(bookings, now).upcoming.find(
    (b) => new Date(b.startsAt) > now && (!slug || b.club.slug === slug),
  );
}
