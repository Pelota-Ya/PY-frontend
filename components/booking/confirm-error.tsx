'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { buttonVariants } from '@/components/ui-pasto';
import { TrackLink } from '@/components/track-link';
import type { ApiError } from '@/lib/api-client';
import { track } from '@/lib/track';
import { whatsappUrl } from '@/lib/whatsapp';

const action = 'mt-1 inline-flex min-h-11 items-center font-bold text-primary underline';

/**
 * Error al confirmar, con la salida que corresponde: escribirle al club (tope de reservas web) o elegir otro horario
 * (ocupado). Con el tope, la salida es el botón principal: confirmar de nuevo daría el mismo error.
 */
export function ConfirmError({
  error,
  clubPhone,
  slug,
  whatsappText,
  backToGrid,
}: {
  error: ApiError;
  clubPhone: string | null;
  slug: string;
  /** Mensaje ya escrito para el club: qué turno quería y con qué número. */
  whatsappText: string;
  backToGrid: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // En pantallas bajas el cartel aparece debajo de la vista: se lo trae para que se vea la salida.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [error]);
  const wa = whatsappUrl(clubPhone ?? undefined, whatsappText);
  const limited = error.code === 'TOO_MANY_BOOKINGS';

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div role="alert" className="rounded-[var(--radius)] border border-destructive/30 bg-card p-3.5 text-sm">
        <p>{error.message}</p>
        {error.code === 'SLOT_TAKEN' && (
          <Link href={backToGrid} onClick={() => track(slug, 'went_back')} className={action}>
            Elegir otro horario
          </Link>
        )}
      </div>
      {limited &&
        (wa ? (
          <TrackLink
            slug={slug}
            name="whatsapp_tapped"
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants()}
          >
            Escribirle al club por WhatsApp
          </TrackLink>
        ) : clubPhone ? (
          <TrackLink slug={slug} name="call_tapped" href={`tel:${clubPhone}`} className={buttonVariants()}>
            Llamar al club ({clubPhone})
          </TrackLink>
        ) : (
          <Link href={`/${slug}`} className={buttonVariants({ variant: 'ghost' })}>
            Ver los datos del club
          </Link>
        ))}
    </div>
  );
}
