'use client';

import { BOOKING_COLUMN } from '@/components/booking/booking-column';
import { ButtonLink } from '@/components/ui-pasto';
import { track } from '@/lib/track';
import { cn } from '@/lib/utils';

/**
 * El link es de un día que no se puede reservar: ya pasó (un link viejo de WhatsApp) o está más adelante de lo que
 * permite el club. Reintentar daría siempre lo mismo: la salida es la grilla, sin la fecha del link.
 */
export function DayOutOfWindow({
  slug,
  sport,
  time,
  message,
}: {
  slug: string;
  sport: string | null;
  time: string;
  /** El de la API: dice hasta cuántos días adelante se puede reservar. */
  message: string;
}) {
  const past = new Date(time) < new Date();
  return (
    <main className="py-5">
      <div className={cn('flex flex-col gap-4 px-5', BOOKING_COLUMN)}>
        <h1 className="text-2xl font-bold">{past ? 'Ese día ya pasó' : 'Ese día todavía no se puede reservar'}</h1>
        <p className="text-muted-foreground">
          {past ? 'El link es de un turno viejo. Elegí otro día, te mostramos los horarios libres.' : message}
        </p>
        <ButtonLink
          href={sport ? `/${slug}?${new URLSearchParams({ deporte: sport })}` : `/${slug}`}
          onClick={() => track(slug, 'went_back')}
        >
          Ver horarios libres
        </ButtonLink>
      </div>
    </main>
  );
}
