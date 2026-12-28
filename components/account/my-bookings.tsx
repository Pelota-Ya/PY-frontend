'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AccountMenu } from '@/components/account/account-menu';
import { AccountScreen } from '@/components/account/account-screen';
import { BookingRow, FeaturedBooking, PastBooking } from '@/components/account/booking-cards';
import { LoadError } from '@/components/account/load-error';
import { SignedOut } from '@/components/account/signed-out';
import { ButtonLink, Card, SectionLabel, Skeleton } from '@/components/ui-pasto';
import { PLAYER_BOOKINGS_KEY, playerBookingsQuery } from '@/hooks/use-player';
import { ApiError } from '@/lib/api-client';
import { saveBookingHint } from '@/lib/booking-hint';
import { splitBookings } from '@/lib/booking-status';
import { formatDayLong, localDate } from '@/lib/format';
import { playerService } from '@/lib/services/player.service';
import type { PlayerBooking } from '@/lib/types/player';

const dayOf = (b: PlayerBooking) => formatDayLong(localDate(b.startsAt, b.club.timezone));

/** Los turnos de la cuenta, de todos los clubes. La API solo devuelve los de quien tiene la sesión abierta. */
export function MyBookings() {
  const { data, error, refetch } = useQuery(playerBookingsQuery);
  const signedOut = error instanceof ApiError && error.status === 401;

  return (
    <AccountScreen title="Mis turnos" aside={<AccountMenu onLight />} className="lg:max-w-[920px]">
      {signedOut ? (
        <SignedOut back="/mis-turnos">
          Entrá a tu cuenta para ver tus turnos. Si reservaste sin cuenta, tu turno está en el link que te quedó al
          reservar.
        </SignedOut>
      ) : data ? (
        <BookingList bookings={data.bookings} />
      ) : error ? (
        <LoadError onRetry={() => refetch()}>
          No pudimos cargar tus turnos. Revisá tu conexión y probá de nuevo.
        </LoadError>
      ) : (
        <div role="status" aria-label="Cargando tus turnos" className="mt-3 flex max-w-[480px] flex-col gap-3">
          <Skeleton className="h-[268px]" />
          <Skeleton className="h-[66px]" />
          <Skeleton className="mt-3 h-[18px] w-[110px]" />
          <Skeleton className="h-[66px]" />
          <Skeleton className="h-[66px]" />
        </div>
      )}
    </AccountScreen>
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
    const list = qc.setQueryData<{ bookings: PlayerBooking[] }>(
      PLAYER_BOOKINGS_KEY,
      (old) => old && { bookings: old.bookings.map((x) => (x.id === b.id ? { ...x, ...booking } : x)) },
    );
    if (list) saveBookingHint(list.bookings);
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
      <div className="lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <section aria-labelledby="por-jugar" className="mt-3 lg:mt-0">
          {/* En el celular se entiende solo: es lo primero de la pantalla. */}
          <SectionLabel id="por-jugar" role="heading" aria-level={2} className="sr-only lg:not-sr-only lg:mt-5 lg:mb-2">
            Por jugar
          </SectionLabel>
          {upcoming.length ? (
            <ul className="flex flex-col gap-3">
              {upcoming.map((b, i) => (
                <li key={b.id}>
                  {i === 0 ? (
                    <FeaturedBooking b={b} onCancel={() => cancel(b)} />
                  ) : (
                    <BookingRow b={b} onCancel={() => cancel(b)} />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <NoUpcoming lastClub={past[0]?.club} />
          )}
        </section>
        <div>
          {past.length > 0 && (
            <section aria-labelledby="anteriores">
              <SectionLabel id="anteriores" role="heading" aria-level={2}>
                Anteriores
              </SectionLabel>
              <ul className="flex flex-col gap-2.5">
                {past.map((b) => (
                  <li key={b.id}>
                    <PastBooking b={b} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="mt-6 text-sm text-muted-foreground">
            Los turnos que te anotó el club y los turnos fijos no aparecen acá.
          </p>
        </div>
      </div>
    </>
  );
}

function NoUpcoming({ lastClub }: { lastClub?: PlayerBooking['club'] }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-5 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Ticket className="size-7" aria-hidden />
      </span>
      <h3 className="text-xl font-bold">No tenés turnos por jugar</h3>
      <p className="text-muted-foreground">Cuando reserves con tu cuenta, el turno aparece acá.</p>
      {lastClub && (
        <ButtonLink href={`/${lastClub.slug}`} className="h-auto min-h-[54px] py-2 text-center">
          Reservar en {lastClub.name}
        </ButtonLink>
      )}
      <ButtonLink href="/" variant={lastClub ? 'ghost' : 'primary'}>
        {lastClub ? 'Buscar otro club' : 'Buscar un club'}
      </ButtonLink>
    </Card>
  );
}
