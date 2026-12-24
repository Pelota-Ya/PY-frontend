'use client';

import { useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Check, MessageCircle, Navigation } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { AccountOffer } from '@/components/account/account-offer';
import { BackToClub } from '@/components/booking/back-to-club';
import { BOOKING_COLUMN } from '@/components/booking/booking-column';
import { BookingDoneSkeleton } from '@/components/booking/booking-skeletons';
import { CancelledScreen, PendingScreen } from '@/components/booking/booking-state-screens';
import { CancelSection } from '@/components/booking/cancel-section';
import { RecurringRequestNote } from '@/components/booking/recurring-request-note';
import { Button, ButtonLink, Card } from '@/components/ui-pasto';
import { JUST_BOOKED_KEY, PLAYER_BOOKINGS_KEY, usePlayer } from '@/hooks/use-player';
import { useBooking } from '@/hooks/use-public-data';
import { bookingScreen } from '@/lib/booking-status';
import { bookingIcs } from '@/lib/calendar';
import { formatDayLong, formatDayShort, formatPrice, formatTime, localDate, courtLabel } from '@/lib/format';
import { playerService } from '@/lib/services/player.service';
import { bookingsService } from '@/lib/services/public.service';
import type { PublicBooking } from '@/lib/types/public';
import { cn } from '@/lib/utils';

export function BookingDone({ token }: { token: string }) {
  const isNew = useSearchParams().get('nueva') === '1';
  const q = useBooking(token);
  const qc = useQueryClient();
  const { player } = usePlayer();
  // Solo quien acaba de reservar en esta pestaña: el link compartido (aun con ?nueva=1) no le pasa el turno a otro.
  const isMine = !!player && !!q.data;
  useEffect(() => {
    if (!isMine || sessionStorage.getItem(JUST_BOOKED_KEY) !== token) return;
    playerService.linkBooking(token).then(
      () => {
        sessionStorage.removeItem(JUST_BOOKED_KEY);
        return qc.invalidateQueries({ queryKey: PLAYER_BOOKINGS_KEY });
      },
      () => {}, // El turno ya está reservado y se maneja desde este link: no hay nada que avisar.
    );
  }, [isMine, token, qc]);
  if (q.isLoading) return <BookingDoneSkeleton />;
  if (q.error || !q.data)
    return <p className={cn('p-5', BOOKING_COLUMN)}>{q.error?.message ?? 'No encontramos esa reserva.'}</p>;
  const b = q.data;
  const screen = bookingScreen(b);
  const cancel = async () => {
    qc.setQueryData(['booking', token], await bookingsService.cancel(token));
    qc.invalidateQueries({ queryKey: PLAYER_BOOKINGS_KEY });
  };
  if (screen === 'pending') return <PendingScreen b={b} onCancel={cancel} />;
  if (screen === 'confirmed') return <Confirmed b={b} onCancel={cancel} isNew={isNew} />;
  return <CancelledScreen b={b} reason={screen} />;
}

function Confirmed({ b, onCancel, isNew }: { b: PublicBooking; onCancel: () => Promise<void>; isNew: boolean }) {
  const tz = b.club.timezone;
  const date = localDate(b.startsAt, tz);
  const shareText = `Reservé ${courtLabel(b)} en ${b.club.name} · ${formatDayShort(date)} ${formatTime(b.startsAt, tz)}. ¡Nos vemos!`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.club.address)}`;

  return (
    <main className="min-h-dvh bg-primary pb-10 text-primary-foreground">
      <div className={BOOKING_COLUMN}>
        <BackToClub slug={b.club.slug} clubName={b.club.name} tone="onPrimary" />
        <div className="flex flex-col items-center px-6 pt-4 text-center">
          <div className="grid size-[92px] place-items-center rounded-full bg-accent text-accent-foreground">
            <Check className="size-11" strokeWidth={3} aria-hidden />
          </div>
          <h1 className="mt-5 text-[40px] leading-none font-bold">
            {isNew
              ? `¡Listo${b.customerName ? `, ${b.customerName.split(' ')[0]}` : ''}!`
              : b.approvedAt
                ? '¡Confirmado!'
                : 'Tu turno'}
          </h1>
          <p className="mt-2 text-[17px] opacity-90">
            {b.approvedAt && !isNew && `${b.club.name} confirmó tu reserva. `}
            Te esperamos el {formatDayLong(date)} a las {formatTime(b.startsAt, tz)}.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 px-5">
          <RecurringRequestNote b={b} />
          <Card className="px-4 py-1.5 text-foreground">
            {[
              [b.club.playersChooseCourt ? 'Cancha' : 'Deporte', courtLabel(b)],
              ['Horario', `${formatTime(b.startsAt, tz)} – ${formatTime(b.endsAt, tz)}`],
              ['A pagar en el club', b.price !== null ? formatPrice(b.price) : '—'],
              ['Código', b.code ?? '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-dashed border-border py-2.5 last:border-0">
                <span className="text-muted-foreground">{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </Card>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 px-5">
          <ButtonLink
            variant="accent"
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle aria-hidden /> Avisarle al equipo
          </ButtonLink>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="ghostOnPrimary"
              onClick={() => {
                const url = URL.createObjectURL(new Blob([bookingIcs(b)], { type: 'text/calendar' }));
                const a = Object.assign(document.createElement('a'), {
                  href: url,
                  download: `turno-${b.code ?? 'cancha'}.ics`,
                });
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <CalendarPlus aria-hidden /> Agendar
            </Button>
            <ButtonLink
              variant="ghostOnPrimary"
              className="whitespace-nowrap"
              href={mapsHref}
              target="_blank"
              rel="noreferrer"
            >
              <Navigation aria-hidden /> Cómo llegar
            </ButtonLink>
          </div>
          <AccountOffer />
        </div>

        <div className="mt-6 px-5">
          <CancelSection b={b} onCancel={onCancel} />
        </div>
      </div>
    </main>
  );
}
