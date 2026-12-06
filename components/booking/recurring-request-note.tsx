import { CalendarClock, Repeat } from 'lucide-react';
import { recurringRequestNote } from '@/lib/recurring-request';
import type { PublicBooking } from '@/lib/types/public';

/** Estado del pedido de "este horario todas las semanas", en la página de la reserva. */
export function RecurringRequestNote({ b }: { b: PublicBooking }) {
  const note = recurringRequestNote(b);
  if (!note) return null;
  const Icon = note.tone === 'ok' ? Repeat : CalendarClock;
  return (
    <p
      role="status"
      className="flex items-start gap-2.5 rounded-[var(--radius)] border bg-card p-3.5 text-sm text-foreground"
    >
      <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <span>{note.text}</span>
    </p>
  );
}
