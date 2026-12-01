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
