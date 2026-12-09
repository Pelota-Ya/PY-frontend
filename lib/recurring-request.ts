import { formatTime } from '@/lib/format';
import type { PublicBooking } from '@/lib/types/public';

/** "los martes", "los sábados": el día de la semana de ese turno, en la zona del club. */
export function weekdayPlural(iso: string, tz: string): string {
  const day = new Intl.DateTimeFormat('es-AR', { weekday: 'long', timeZone: tz }).format(new Date(iso));
  return `los ${day.endsWith('s') ? day : `${day}s`}`;
}

/**
 * Qué decirle al jugador sobre su pedido de "este horario todas las semanas". null si no pidió nada, o si la reserva
 * ya no está en pie (la API ya anula los pedidos pendientes de reservas canceladas).
 */
export function recurringRequestNote(
  b: Pick<PublicBooking, 'recurringRequest' | 'status' | 'startsAt' | 'club'>,
): { tone: 'info' | 'ok'; text: string } | null {
  if (!b.recurringRequest || b.status === 'cancelled') return null;
  const slot = `${weekdayPlural(b.startsAt, b.club.timezone)} a las ${formatTime(b.startsAt, b.club.timezone)}`;
  switch (b.recurringRequest) {
    case 'pending':
      return {
        tone: 'info',
        text: `Le pediste al club este horario fijo, ${slot}. Te va a avisar por WhatsApp si te lo puede dejar.`,
      };
    case 'approved':
      return { tone: 'ok', text: `Es tu turno fijo: el club te lo dejó ${slot}.` };
    case 'rejected':
      return { tone: 'info', text: `El club no pudo dejarte fijo ${slot}, pero este turno sigue en pie.` };
    default:
      return null;
  }
}
