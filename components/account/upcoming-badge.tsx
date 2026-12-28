import { usePlayerBookings } from '@/hooks/use-player';
import { splitBookings } from '@/lib/booking-status';

/** "2 por jugar". Sin turnos, o si no cargan, no muestra nada. */
export function UpcomingBadge() {
  const { data } = usePlayerBookings();
  const count = splitBookings(data?.bookings ?? []).upcoming.length;
  if (!count) return null;
  return (
    <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-sm font-bold whitespace-nowrap text-secondary-foreground">
      {count} por jugar
    </span>
  );
}
