'use client';

import { ArrowLeft, Info } from 'lucide-react';
import Link from 'next/link';
import { ClubSuspended, suspendedFrom } from '@/components/club/club-suspended';
import { BookingPickerSkeleton, SlotGridSkeleton } from '@/components/booking/booking-skeletons';
import { DayStrip } from '@/components/booking/day-strip';
import { SlotGrid } from '@/components/booking/slot-grid';
import { TrackView } from '@/components/track-view';
import { BottomBar, Button, ButtonLink, Chip } from '@/components/ui-pasto';
import { useBookingParams } from '@/hooks/use-booking-params';
import { useAvailability, useClub } from '@/hooks/use-public-data';
import { bookingQuery } from '@/lib/booking-query';
import { addDays, formatDayShort, formatDuration, formatPrice, formatTime, groupByTime, localDate } from '@/lib/format';
import { track, wantedDay, wantedSlot } from '@/lib/track';

export function BookingPicker({ slug }: { slug: string }) {
  const p = useBookingParams();
  const club = useClub(slug);
  const sport = p.sport ?? club.data?.sports[0]?.code ?? null;
  const date = p.date ?? club.data?.today ?? null;
  const day = useAvailability(slug, date, sport);

  if (club.isLoading) return <BookingPickerSkeleton />;
  const suspended = suspendedFrom(club.error);
  if (suspended) return <ClubSuspended {...suspended} withTitle />;
  if (club.error || !club.data) return <p className="p-5">{club.error?.message ?? 'No encontramos el club.'}</p>;
  const c = club.data;
  const sportName = c.sports.find((s) => s.code === sport)?.name ?? '';
  // Los horarios que ya empezaron no se ofrecen (si no, aparecen como "Ocupado" y confunden).
  const now = Date.now();
  const allOptions = day.data ? groupByTime(day.data, c.playersChooseCourt) : [];
  const options = allOptions.filter((o) => new Date(o.startsAt).getTime() > now);
  const selected = options.find((o) => o.startsAt === p.time) ?? null;
  const court = selected?.free.find((f) => f.courtId === p.court) ?? selected?.free[0] ?? null;
  const slotMinutes = day.data?.courts.find((x) => x.id === court?.courtId)?.slotMinutes;
  const nextDayWithSpace = !day.isFetching && day.data && options.every((o) => o.free.length === 0);
  const lastDay = addDays(c.today, c.bookingWindowDays);
  const selectDay = (d: string) => {
    track(slug, 'day_changed');
    p.set({ fecha: d, hora: null, cancha: null });
  };
  const canGoNext = date !== null && addDays(date, 1) <= lastDay;

  return (
    <main className="min-h-dvh pb-44">
      <TrackView slug={slug} name="times_view" />
      {nextDayWithSpace && date && <TrackView slug={slug} name="no_slots" wanted={wantedDay(date)} />}
      <header className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <Link
          href={`/${slug}`}
          onClick={() => track(slug, 'went_back')}
          aria-label="Volver al club"
          className="grid size-11 place-items-center rounded-xl border bg-card"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Elegí tu turno</h1>
          <p className="text-[13px] text-muted-foreground">
            {sportName} · {c.name}
          </p>
        </div>
      </header>

      {c.sports.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-5 pb-3">
          {c.sports.map((s) => (
            <Chip
              key={s.code}
              active={s.code === sport}
              onClick={() => {
                track(slug, 'sport_changed');
                p.set({ deporte: s.code, hora: null, cancha: null });
              }}
            >
              {s.name}
            </Chip>
          ))}
        </div>
      )}

      {date && <DayStrip today={c.today} days={c.bookingWindowDays} selected={date} onSelect={selectDay} />}

      <div className="px-5">
        {day.error && (
          <p role="alert" className="mt-5 rounded-[var(--radius)] border border-destructive/30 bg-card p-4 text-sm">
            {day.error.message}{' '}
            <button type="button" className="font-bold underline" onClick={() => day.refetch()}>
              Reintentar
            </button>
          </p>
        )}
        {day.isLoading && <SlotGridSkeleton />}
        {day.data && options.length === 0 && (
          <p className="mt-6 text-muted-foreground">
            {allOptions.length === 0
              ? 'El club está cerrado este día. Probá con otro.'
              : 'Ya no quedan turnos por delante este día. Probá con otro.'}
          </p>
        )}
        {nextDayWithSpace && options.length > 0 && date && canGoNext && (
          <p className="mt-5 rounded-[var(--radius)] bg-card p-3.5 text-sm">
            No quedan turnos el {formatDayShort(date)}.{' '}
            <button
              type="button"
              className="font-bold text-primary underline"
              onClick={() => selectDay(addDays(date, 1))}
            >
              Ver el {formatDayShort(addDays(date, 1))}
            </button>
          </p>
        )}
        {day.data && (
          <SlotGrid
            options={options}
            timezone={c.timezone}
            selected={selected?.startsAt ?? null}
            clubPhone={c.phone}
            onCall={() => track(slug, 'call_tapped')}
            chooseCourt={c.playersChooseCourt}
            // Se escriben también deporte y fecha: si quedaron los valores por defecto, la URL no los tenía.
            onSelect={(o) => {
              track(slug, 'slot_selected', undefined, wantedSlot(o.startsAt, c.timezone));
              p.set({ deporte: sport, fecha: date, hora: o.startsAt, cancha: o.free[0]?.courtId ?? null });
            }}
          />
        )}
        {selected && c.playersChooseCourt && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold">Cancha</p>
            <div className="flex flex-wrap gap-2">
              {selected.free.map((f) => (
                <Chip
                  key={f.courtId}
                  active={f.courtId === court?.courtId}
                  onClick={() => {
                    track(slug, 'court_selected');
                    p.set({ cancha: f.courtId });
                  }}
                >
                  {f.courtName}
                </Chip>
              ))}
              {/* Reservadas o bloqueadas por el club a esa hora: visibles pero no elegibles. */}
              {selected.taken.map((t) => (
                <Chip key={t.courtId} disabled className="cursor-not-allowed line-through opacity-50">
                  {t.courtName} · ocupada
                </Chip>
              ))}
            </div>
          </div>
        )}
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Info className="size-4 shrink-0" aria-hidden />
          Podés cancelar hasta {c.cancellationHours} h antes.
        </p>
      </div>

      {/* Mismo alto con o sin horario elegido: la barra no salta al tocar uno. */}
      <BottomBar>
        <div className="mb-2.5 flex min-h-[46px] items-center justify-between">
          {selected && court ? (
            <>
              <div>
                <p className="font-bold">
                  {formatDayShort(localDate(selected.startsAt, c.timezone))} ·{' '}
                  {formatTime(selected.startsAt, c.timezone)}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  {c.playersChooseCourt ? court.courtName : sportName}
                  {slotMinutes ? ` · ${formatDuration(slotMinutes)}` : ''}
                </p>
              </div>
              <p className="font-[family-name:var(--font-display)] text-[22px] font-extrabold tabular-nums">
                {formatPrice(court.price)}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Elegí un horario libre</p>
          )}
        </div>
        {selected && court && date ? (
          <ButtonLink
            href={`/${slug}/reservar/confirmar?${bookingQuery({ sport: sport ?? '', date, time: selected.startsAt, court: court.courtId })}`}
          >
            Continuar
          </ButtonLink>
        ) : (
          <Button disabled>Continuar</Button>
        )}
      </BottomBar>
    </main>
  );
}
