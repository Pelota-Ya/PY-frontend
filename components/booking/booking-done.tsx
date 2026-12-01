'use client';

import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CalendarPlus, Check, MessageCircle, Navigation } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, ButtonLink, Card } from '@/components/ui-pasto';
import { useBooking } from '@/hooks/use-public-data';
import { ApiError } from '@/lib/api-client';
import { bookingIcs } from '@/lib/calendar';
import { formatDayLong, formatDayShort, formatPrice, formatTime, localDate } from '@/lib/format';
import { bookingsService } from '@/lib/services/public.service';
import type { PublicBooking } from '@/lib/types/public';

export function BookingDone({ token }: { token: string }) {
  const isNew = useSearchParams().get('nueva') === '1';
  const q = useBooking(token);
  if (q.isLoading) return <p className="p-5 text-muted-foreground">Cargando tu turno…</p>;
  if (q.error || !q.data) return <p className="p-5">{q.error?.message ?? 'No encontramos esa reserva.'}</p>;
  const b = q.data;
  return b.status === 'cancelled' ? <Cancelled b={b} /> : <Confirmed b={b} token={token} isNew={isNew} />;
}

function Confirmed({ b, token, isNew }: { b: PublicBooking; token: string; isNew: boolean }) {
  const tz = b.club.timezone;
  const date = localDate(b.startsAt, tz);
  const shareText = `Reservé ${b.court.name} en ${b.club.name} · ${formatDayShort(date)} ${formatTime(b.startsAt, tz)}. ¡Nos vemos!`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.club.address)}`;

  return (
    <main className="min-h-dvh bg-primary pb-10 text-primary-foreground">
      <div className="flex flex-col items-center px-6 pt-[max(3rem,env(safe-area-inset-top))] text-center">
        <div className="grid size-[92px] place-items-center rounded-full bg-accent text-accent-foreground">
          <Check className="size-11" strokeWidth={3} aria-hidden />
        </div>
        <h1 className="mt-5 text-[40px] leading-none font-bold">
          {isNew ? `¡Listo${b.customerName ? `, ${b.customerName.split(' ')[0]}` : ''}!` : 'Tu turno'}
        </h1>
        <p className="mt-2 text-[17px] opacity-85">
          Te esperamos el {formatDayLong(date)} a las {formatTime(b.startsAt, tz)}.
        </p>
      </div>

      <div className="mt-6 px-5">
        <Card className="px-4 py-1.5 text-foreground">
          {[
            ['Cancha', b.court.name],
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
          <ButtonLink variant="ghostOnPrimary" href={mapsHref} target="_blank" rel="noreferrer">
            <Navigation aria-hidden /> Cómo llegar
          </ButtonLink>
        </div>
      </div>

      <CancelSection b={b} token={token} />
    </main>
  );
}

function CancelSection({ b, token }: { b: PublicBooking; token: string }) {
  const qc = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tz = b.club.timezone;
  const canCancel = new Date() < new Date(b.cancellableUntil);

  if (!canCancel) {
    return (
      <p className="mt-6 px-6 text-center text-sm opacity-85">
        Ya pasó el plazo para cancelar online. Si no podés ir, avisale al club
        {b.club.phone ? ` al ${b.club.phone}` : ''}.
      </p>
    );
  }
  return (
    <div className="mt-6 px-5">
      {!asking ? (
        <p className="text-center text-sm opacity-85">
          ¿No podés ir?{' '}
          <button type="button" className="font-bold underline" onClick={() => setAsking(true)}>
            Cancelar turno
          </button>{' '}
          (gratis hasta el {formatDayShort(localDate(b.cancellableUntil, tz))} a las{' '}
          {formatTime(b.cancellableUntil, tz)})
        </p>
      ) : (
        <Card className="p-4 text-foreground" role="alertdialog" aria-labelledby="cancel-title">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-6 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 id="cancel-title" className="text-xl font-bold">
                ¿Cancelar tu turno?
              </h2>
              <p className="text-sm text-muted-foreground">
                {formatDayShort(localDate(b.startsAt, tz))} a las {formatTime(b.startsAt, tz)} · {b.court.name}. El
                horario queda libre para otro equipo.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              variant="danger"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  const updated = await bookingsService.cancel(token);
                  qc.setQueryData(['booking', token], updated);
                } catch (e) {
                  setError(e instanceof ApiError ? e.message : 'No pudimos cancelar. Probá de nuevo.');
                  setBusy(false);
                }
              }}
            >
              {busy ? 'Cancelando…' : 'Sí, cancelar turno'}
            </Button>
            <Button variant="ghost" onClick={() => setAsking(false)}>
              No, volver
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function Cancelled({ b }: { b: PublicBooking }) {
  const tz = b.club.timezone;
  return (
    <main className="flex min-h-dvh flex-col gap-4 p-6 pt-[max(3rem,env(safe-area-inset-top))]">
      <h1 className="text-[34px] leading-none font-bold">Turno cancelado</h1>
      <p className="text-muted-foreground">
        Cancelaste {b.court.name} del {formatDayLong(localDate(b.startsAt, tz))} a las {formatTime(b.startsAt, tz)}. No
        tiene costo.
      </p>
      <ButtonLink href={`/${b.club.slug}/reservar`}>Reservar otro horario</ButtonLink>
    </main>
  );
}
