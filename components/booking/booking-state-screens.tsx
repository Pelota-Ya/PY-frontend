'use client';

import { Hourglass } from 'lucide-react';
import { AccountOffer } from '@/components/account/account-offer';
import { ButtonLink, Card } from '@/components/ui-pasto';
import { BackToClub } from '@/components/booking/back-to-club';
import { BOOKING_COLUMN } from '@/components/booking/booking-column';
import { CancelSection, ClubPhoneLink } from '@/components/booking/cancel-section';
import { RecurringRequestNote } from '@/components/booking/recurring-request-note';
import { formatDayLong, formatDayShort, formatTime, localDate, courtLabel } from '@/lib/format';
import type { PublicBooking } from '@/lib/types/public';
import { cn } from '@/lib/utils';

/** El club pidió aprobar las reservas de números nuevos: el horario está tomado, falta el OK del club. */
export function PendingScreen({ b, onCancel }: { b: PublicBooking; onCancel: () => Promise<void> }) {
  const tz = b.club.timezone;
  const date = localDate(b.startsAt, tz);
  return (
    <main className="min-h-dvh pb-10">
      <div className={BOOKING_COLUMN}>
        <BackToClub slug={b.club.slug} clubName={b.club.name} tone="light" />
        <div className="flex flex-col items-center px-6 pt-4 text-center">
          <div className="grid size-[92px] place-items-center rounded-full bg-secondary text-primary">
            <Hourglass className="size-11" aria-hidden />
          </div>
          <h1 className="mt-5 text-[34px] leading-none font-bold">Esperando confirmación del club</h1>
          <p className="mt-3 text-[17px] text-muted-foreground">
            Te guardamos el turno de {courtLabel(b)} el {formatDayLong(date)} a las {formatTime(b.startsAt, tz)}.{' '}
            {b.club.name} confirma las reservas nuevas antes de darlas por hechas.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 px-5">
          <RecurringRequestNote b={b} />
          <Card className="p-4 text-sm" role="status">
            <p>Dejá esta página abierta o guardá el link: se actualiza sola cuando el club responda.</p>
            {b.approvalExpiresAt && (
              <p className="mt-2 text-muted-foreground">
                Si el club no la confirma antes del {formatDayShort(localDate(b.approvalExpiresAt, tz))} a las{' '}
                {formatTime(b.approvalExpiresAt, tz)}, se cancela sola y el horario se libera.
                {b.club.phone && (
                  <>
                    {' '}
                    Si lo necesitás confirmado ya, llamá al club: <ClubPhoneLink phone={b.club.phone} />.
                  </>
                )}
              </p>
            )}
          </Card>
          <AccountOffer />
        </div>
        <div className="mt-6 px-5">
          <CancelSection b={b} onCancel={onCancel} tone="light" />
        </div>
      </div>
    </main>
  );
}

const TITLE = {
  // "Reserva" sirve igual si estaba confirmada o esperando al club (la pendiente nunca fue un turno hecho).
  cancelled: 'Reserva cancelada',
  'club-cancelled': 'El club canceló tu reserva',
  expired: 'El club no llegó a confirmar',
} as const;

/** Reserva cancelada: por el jugador, por el club, o porque el club no la confirmó a tiempo. */
export function CancelledScreen({ b, reason }: { b: PublicBooking; reason: keyof typeof TITLE }) {
  const tz = b.club.timezone;
  const when = `${courtLabel(b)} del ${formatDayLong(localDate(b.startsAt, tz))} a las ${formatTime(b.startsAt, tz)}`;
  return (
    <main className="min-h-dvh pb-6 pt-[max(3rem,env(safe-area-inset-top))]">
      <div className={cn('flex flex-col gap-4 px-6', BOOKING_COLUMN)}>
        <h1 className="text-[34px] leading-none font-bold">{TITLE[reason]}</h1>
        <p className="text-muted-foreground">
          {reason === 'cancelled' && `Cancelaste tu reserva de ${when}. No tiene costo.`}
          {reason === 'club-cancelled' && `${b.club.name} canceló tu reserva de ${when}. No tiene costo.`}
          {reason === 'expired' &&
            `Tu reserva de ${when} se canceló porque el club no la confirmó a tiempo. No tiene costo.`}
          {reason !== 'cancelled' && b.club.phone && (
            <>
              {' '}
              Si querés ese horario, llamá al club: <ClubPhoneLink phone={b.club.phone} />.
            </>
          )}
        </p>
        <ButtonLink href={`/${b.club.slug}`}>
          {reason === 'cancelled' ? 'Reservar otro horario' : 'Ver otros horarios'}
        </ButtonLink>
      </div>
    </main>
  );
}
