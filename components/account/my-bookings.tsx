'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CancelSection } from '@/components/booking/cancel-section';
import { Button, ButtonLink, Card, SectionLabel, Skeleton } from '@/components/ui-pasto';
import { PLAYER_BOOKINGS_KEY } from '@/hooks/use-player';
import { ApiError } from '@/lib/api-client';
import { bookingScreen, splitBookings } from '@/lib/booking-status';
import { courtLabel, formatDayLong, formatPrice, formatTime, localDate } from '@/lib/format';
import { loginHref } from '@/lib/return-path';
import { playerService } from '@/lib/services/player.service';
import type { PlayerBooking } from '@/lib/types/player';

const dayOf = (b: PlayerBooking) => formatDayLong(localDate(b.startsAt, b.club.timezone));

/** Los turnos de la cuenta, de todos los clubes. La API solo devuelve los de quien tiene la sesión abierta. */
export function MyBookings() {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: PLAYER_BOOKINGS_KEY,
    queryFn: playerService.bookings,
  });
  const signedOut = error instanceof ApiError && error.status === 401;

  return (
    <main className="mx-auto min-h-dvh max-w-[440px] px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
      <header className="flex items-center gap-3 pb-2">
        <Link
          href="/"
          aria-label="Volver al inicio"
          className="grid size-11 place-items-center rounded-xl border bg-card"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <h1 className="flex-1 text-[26px] font-bold">Mis turnos</h1>
        {data && !signedOut && (
          <Link
            href={loginHref('/mis-turnos')}
            className="inline-flex h-11 items-center px-1 font-semibold text-primary underline underline-offset-2"
          >
            Tu cuenta
          </Link>
        )}
      </header>
      {signedOut ? (
        <SignedOut />
      ) : data ? (
        <BookingList bookings={data.bookings} />
      ) : error ? (
        <div className="mt-4 flex flex-col gap-4">
          <p role="alert">{error.message}</p>
          <Button disabled={isFetching} onClick={() => refetch()}>
            {isFetching ? 'Probando…' : 'Reintentar'}
          </Button>
        </div>
      ) : (
        <div role="status" aria-label="Cargando tus turnos" className="mt-4 flex flex-col gap-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      )}
    </main>
  );
}

function SignedOut() {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <p className="text-muted-foreground">
        Entrá a tu cuenta para ver tus turnos. Si reservaste sin cuenta, tu turno está en el link que te quedó al
        reservar.
      </p>
      {/* Carga completa, no <Link>: ver AccountOffer (el botón de Google y la Referrer-Policy del turno). */}
      <Button onClick={() => window.location.assign(loginHref('/mis-turnos'))}>Entrar o crear cuenta</Button>
    </div>
  );
}

function BookingList({ bookings }: { bookings: PlayerBooking[] }) {
  const qc = useQueryClient();
  const [cancelled, setCancelled] = useState<PlayerBooking | null>(null);
  const notice = useRef<HTMLParagraphElement>(null);
  const { upcoming, past } = splitBookings(bookings);

  // El turno cancelado cambia de sección y el botón que se tocó desaparece: el foco va al aviso.
  useEffect(() => notice.current?.focus(), [cancelled]);

  async function cancel(b: PlayerBooking) {
    const { booking } = await playerService.cancelBooking(b.id);
    qc.setQueryData<{ bookings: PlayerBooking[] }>(
      PLAYER_BOOKINGS_KEY,
      (old) => old && { bookings: old.bookings.map((x) => (x.id === b.id ? { ...x, ...booking } : x)) },
    );
    setCancelled(b);
  }

  return (
    <>
      {cancelled && (
        <p
          ref={notice}
          tabIndex={-1}
          role="status"
          className="mt-2 rounded-xl bg-secondary p-3 text-sm font-semibold outline-none"
        >
          Cancelaste el turno del {dayOf(cancelled)} en {cancelled.club.name}.
        </p>
      )}
      <section aria-labelledby="por-jugar">
        <SectionLabel id="por-jugar" role="heading" aria-level={2}>
          Por jugar
        </SectionLabel>
        {upcoming.length ? (
          <ul className="flex flex-col gap-3">
            {upcoming.map((b) => (
              <li key={b.id}>
                <BookingCard b={b}>
                  <div className="mt-3 border-t border-dashed pt-3">
                    <CancelSection b={b} tone="light" onCancel={() => cancel(b)} />
                  </div>
                </BookingCard>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-muted-foreground">No tenés turnos por jugar.</p>
            <ButtonLink href="/">Buscar un club</ButtonLink>
          </div>
        )}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="anteriores">
          <SectionLabel id="anteriores" role="heading" aria-level={2}>
            Anteriores
          </SectionLabel>
          <ul className="flex flex-col gap-3">
            {past.map((b) => (
              <li key={b.id}>
                <BookingCard b={b} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-6 text-sm text-muted-foreground">
        Acá ves los turnos que reservaste con tu cuenta. Los que te anotó el club y los turnos fijos no aparecen.
      </p>
    </>
  );
}

const STATUS = {
  confirmed: null,
  pending: 'Esperando confirmación del club',
  cancelled: 'Lo cancelaste',
  'club-cancelled': 'Lo canceló el club',
  expired: 'El club no llegó a confirmarlo',
} as const;

function BookingCard({ b, children }: { b: PlayerBooking; children?: React.ReactNode }) {
  const tz = b.club.timezone;
  const status = b.status === 'no_show' ? 'El club marcó que no fuiste' : STATUS[bookingScreen(b)];
  return (
    <Card className="p-4">
      <h3 className="text-lg leading-tight font-bold first-letter:uppercase">
        {dayOf(b)}, {formatTime(b.startsAt, tz)} a {formatTime(b.endsAt, tz)}
      </h3>
      {status && <p className="mt-1 text-sm font-bold">{status}</p>}
      <Link href={`/${b.club.slug}`} className="inline-flex min-h-11 items-center font-semibold text-primary underline">
        {b.club.name}
      </Link>
      <p className="text-sm text-muted-foreground">
        {[courtLabel(b), b.price !== null && formatPrice(b.price), b.code && `Código ${b.code}`]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {children}
    </Card>
  );
}
