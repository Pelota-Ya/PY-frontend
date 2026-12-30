'use client';

import { Info } from 'lucide-react';
import { useEffect } from 'react';
import { NextBooking } from '@/components/account/next-booking';
import { BookingBar } from '@/components/booking/booking-bar';
import { SlotGridSkeleton } from '@/components/booking/booking-skeletons';
import { DayStrip } from '@/components/booking/day-strip';
import { SlotGrid } from '@/components/booking/slot-grid';
import { CLUB_COLUMN } from '@/components/club/club-column';
import { ClubHero } from '@/components/club/club-hero';
import { TodayFree, TodayFreeSkeleton } from '@/components/club/today-free';
import { TrackView } from '@/components/track-view';
import { Card, Chip } from '@/components/ui-pasto';
import { useBookingParams } from '@/hooks/use-booking-params';
import { useAvailability, useClub } from '@/hooks/use-public-data';
import { bookingQuery } from '@/lib/booking-query';
import { addDays, formatDayShort, groupByTime } from '@/lib/format';
import { track, wantedDay, wantedSlot } from '@/lib/track';
import { verifyEarly } from '@/lib/turnstile';
import type { DayAvailability, PublicClub } from '@/lib/types/public';
import { cn } from '@/lib/utils';

interface Props {
  club: PublicClub;
  /** Los horarios de hoy que ya trajo el server, para el deporte de la URL (null si no se pudieron traer). */
  initialToday: { sport: string; data: DayAvailability } | null;
}

/**
 * La pantalla del link del club: el club arriba y, en la misma pantalla, deporte → día → horario → (cancha).
 * Antes eran dos (perfil y "Elegí tu turno"): un toque más y una pantalla casi vacía en el medio.
 */
export function BookingPicker({ club, initialToday }: Props) {
  const slug = club.slug;
  // Si el pedido fresco falla, sigue con el del server.
  const c = useClub(slug, club).data ?? club;
  const p = useBookingParams();
  // Un deporte que el club no tiene (link viejo) cae en el primero, igual que en el server.
  const sport = (c.sports.find((s) => s.code === p.sport) ?? c.sports[0])?.code ?? null;
  const lastDay = addDays(c.today, c.bookingWindowDays);
  // Una fecha rota o fuera de la ventana (link viejo o cortado) cae en hoy: si no, la página se rompía o pedía un día
  // que la API rechaza.
  const date =
    p.date && /^\d{4}-\d{2}-\d{2}$/.test(p.date) && p.date >= c.today && p.date <= lastDay ? p.date : c.today;
  const initial = initialToday ? { date: c.today, ...initialToday } : undefined;
  const day = useAvailability(slug, date, sport, initial);
  const sportName = c.sports.find((s) => s.code === sport)?.name ?? '';
  const hasCourts = c.courts.some((x) => x.sportCode === sport);

  // Los horarios que ya empezaron no se ofrecen (si no, aparecen como "Ocupado" y confunden).
  const now = Date.now();
  const allOptions = day.data ? groupByTime(day.data, c.playersChooseCourt) : [];
  const options = allOptions.filter((o) => new Date(o.startsAt).getTime() > now);
  const selected = options.find((o) => o.startsAt === p.time) ?? null;
  const court = selected?.free.find((f) => f.courtId === p.court) ?? selected?.free[0] ?? null;
  const slotMinutes = day.data?.courts.find((x) => x.id === court?.courtId)?.slotMinutes;
  const isToday = date === c.today;
  const noneFree = day.data && options.every((o) => o.free.length === 0);
  const nextDay = addDays(date, 1);
  // Sin ningún horario (ni ocupado ni pasado) es que no abre. Los horarios son del deporte elegido: si el club tiene
  // otros, se aclara cuál está cerrado.
  const closed = day.data && allOptions.length === 0;
  const closedText = `estamos cerrados${c.sports.length > 1 ? ` para ${sportName.toLowerCase()}` : ''}`;
  // Con un horario elegido (recién, o porque venía en el link) lo que sigue es confirmar: se adelanta la verificación.
  const hasChoice = selected !== null;
  useEffect(() => {
    if (hasChoice) verifyEarly();
  }, [hasChoice]);
  const selectDay = (d: string) => {
    track(slug, 'day_changed');
    p.set({ fecha: d, hora: null, cancha: null });
  };
  const nextDayButton = nextDay <= lastDay && (
    <button
      type="button"
      className="-my-3 inline-block py-3 font-bold text-primary underline"
      onClick={() => selectDay(nextDay)}
    >
      Ver el {formatDayShort(nextDay)}
    </button>
  );

  return (
    <main className="min-h-dvh pb-44">
      {hasCourts && !day.isFetching && noneFree && <TrackView slug={slug} name="no_slots" wanted={wantedDay(date)} />}
      <ClubHero club={c} sportCode={sport ?? undefined} />

      <div className={cn('flex flex-col gap-3 px-5 pt-4', CLUB_COLUMN)}>
        <NextBooking slug={slug} />
        <h2 className="sr-only">Elegí tu turno</h2>
        {c.sports.length > 1 && (
          <div role="group" aria-label="Deporte" className="-mx-5 flex gap-2 overflow-x-auto px-5">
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
      </div>

      {!hasCourts ? (
        <div className={cn('px-5 pt-3', CLUB_COLUMN)}>
          <Card className="p-4 text-sm text-muted-foreground">
            Este club todavía no cargó sus canchas{sportName ? ` de ${sportName.toLowerCase()}` : ''}. Escribiles
            directo.
          </Card>
        </div>
      ) : (
        <>
          <div className={cn('pt-4', CLUB_COLUMN)}>
            <DayStrip today={c.today} days={c.bookingWindowDays} selected={date} onSelect={selectDay} />
          </div>

          <div className={cn('px-5', CLUB_COLUMN)}>
            {day.error && (
              <p role="alert" className="mt-5 rounded-[var(--radius)] border border-destructive/30 bg-card p-4 text-sm">
                {day.error.message}{' '}
                <button type="button" className="font-bold underline" onClick={() => day.refetch()}>
                  Reintentar
                </button>
              </p>
            )}
            {day.isLoading && isToday && <TodayFreeSkeleton />}
            {day.isLoading && <SlotGridSkeleton />}
            {isToday && <TodayFree options={options} timezone={c.timezone} />}
            {noneFree && (
              <p className="mt-5 rounded-[var(--radius)] bg-card p-3.5 text-sm">
                {isToday ? 'Hoy' : `El ${formatDayShort(date)}`} {closed ? closedText : 'no quedan turnos'}.{' '}
                {nextDayButton || 'Probá con otro día.'}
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
              Podés cancelar sin cargo hasta {c.cancellationHours} h antes.
            </p>
          </div>

          <BookingBar
            timezone={c.timezone}
            choice={
              selected && court
                ? {
                    startsAt: selected.startsAt,
                    what: c.playersChooseCourt ? court.courtName : sportName,
                    slotMinutes,
                    price: court.price,
                    href: `/${slug}/reservar/confirmar?${bookingQuery({ sport: sport ?? '', date, time: selected.startsAt, court: court.courtId })}`,
                  }
                : null
            }
          />
        </>
      )}
    </main>
  );
}
