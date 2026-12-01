'use client';

import { ArrowLeft, Info } from 'lucide-react';
import Link from 'next/link';
import { DayStrip } from '@/components/booking/day-strip';
import { SlotGrid } from '@/components/booking/slot-grid';
import { BottomBar, ButtonLink, Chip } from '@/components/ui-pasto';
import { useBookingParams } from '@/hooks/use-booking-params';
import { useAvailability, useClub } from '@/hooks/use-public-data';
import { addDays, formatDayShort, formatDuration, formatPrice, formatTime, groupByTime, localDate } from '@/lib/format';

export function BookingPicker({ slug }: { slug: string }) {
  const p = useBookingParams();
  const club = useClub(slug);
  const sport = p.sport ?? club.data?.sports[0]?.code ?? null;
  const date = p.date ?? club.data?.today ?? null;
  const day = useAvailability(slug, date, sport);

  if (club.isLoading) return <p className="p-5 text-muted-foreground">Cargando…</p>;
  if (club.error || !club.data) return <p className="p-5">{club.error?.message ?? 'No encontramos el club.'}</p>;
  const c = club.data;
  const sportName = c.sports.find((s) => s.code === sport)?.name ?? '';
  const options = day.data ? groupByTime(day.data) : [];
  const selected = options.find((o) => o.startsAt === p.time) ?? null;
  const court = selected?.free.find((f) => f.courtId === p.court) ?? selected?.free[0] ?? null;
  const slotMinutes = day.data?.courts.find((x) => x.id === court?.courtId)?.slotMinutes;
  const nextDayWithSpace = !day.isFetching && day.data && options.every((o) => o.free.length === 0);
  const lastDay = addDays(c.today, c.bookingWindowDays);
  const canGoNext = date !== null && addDays(date, 1) <= lastDay;

  return (
    <main className="min-h-dvh pb-44">
      <header className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <Link
          href={`/${slug}`}
          aria-label="Volver al club"
          className="grid size-[42px] place-items-center rounded-xl border bg-card"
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
              onClick={() => p.set({ deporte: s.code, hora: null, cancha: null })}
            >
              {s.name}
            </Chip>
          ))}
        </div>
      )}

      {date && (
        <DayStrip
          today={c.today}
          days={c.bookingWindowDays}
          selected={date}
          onSelect={(d) => p.set({ fecha: d, hora: null, cancha: null })}
        />
      )}

      <div className="px-5">
        {day.error && (
          <p role="alert" className="mt-5 rounded-[var(--radius)] border border-destructive/30 bg-card p-4 text-sm">
            {day.error.message}{' '}
            <button type="button" className="font-bold underline" onClick={() => day.refetch()}>
              Reintentar
            </button>
          </p>
        )}
        {day.isLoading && <p className="mt-6 text-muted-foreground">Buscando horarios…</p>}
        {day.data && options.length === 0 && (
          <p className="mt-6 text-muted-foreground">El club está cerrado este día. Probá con otro.</p>
        )}
        {nextDayWithSpace && options.length > 0 && date && canGoNext && (
          <p className="mt-5 rounded-[var(--radius)] bg-card p-3.5 text-sm">
            No quedan turnos el {formatDayShort(date)}.{' '}
            <button
              type="button"
              className="font-bold text-primary underline"
              onClick={() => p.set({ fecha: addDays(date, 1), hora: null, cancha: null })}
            >
              Ver el {formatDayShort(addDays(date, 1))}
            </button>
          </p>
        )}
        {day.data && (
          <div className={day.isPlaceholderData ? 'opacity-50' : undefined}>
            <SlotGrid
              options={options}
              timezone={c.timezone}
              selected={selected?.startsAt ?? null}
              onSelect={(o) => p.set({ hora: o.startsAt, cancha: o.free[0]?.courtId ?? null })}
            />
          </div>
        )}
        {selected && selected.free.length > 1 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold">Cancha</p>
            <div className="flex flex-wrap gap-2">
              {selected.free.map((f) => (
                <Chip
                  key={f.courtId}
                  active={f.courtId === court?.courtId}
                  onClick={() => p.set({ cancha: f.courtId })}
                >
                  {f.courtName}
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

      <BottomBar>
        {selected && court && date ? (
          <>
            <div className="mb-2.5 flex items-center justify-between">
              <div>
                <p className="font-bold">
                  {formatDayShort(localDate(selected.startsAt, c.timezone))} ·{' '}
                  {formatTime(selected.startsAt, c.timezone)}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  {court.courtName}
                  {slotMinutes ? ` · ${formatDuration(slotMinutes)}` : ''}
                </p>
              </div>
              <p className="font-[family-name:var(--font-display)] text-[22px] font-extrabold tabular-nums">
                {formatPrice(court.price)}
              </p>
            </div>
            <ButtonLink href={`/${slug}/reservar/confirmar?${p.query}`}>Continuar</ButtonLink>
          </>
        ) : (
          <p className="py-3 text-center text-sm text-muted-foreground">Elegí un horario libre</p>
        )}
      </BottomBar>
    </main>
  );
}
