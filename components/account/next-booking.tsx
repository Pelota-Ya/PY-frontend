'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Card, press, Skeleton } from '@/components/ui-pasto';
import { usePlayerBookings } from '@/hooks/use-player';
import { nextBooking } from '@/lib/booking-status';
import { courtLabel, dayParts, formatTime, localDate, relativeDay } from '@/lib/format';
import { cn } from '@/lib/utils';

/**
 * El próximo turno de la cuenta, que lleva a Mis turnos. Con `slug`, solo si es en ese club.
 * Sin sesión, sin turnos o si no cargan, la pantalla sigue igual.
 */
export function NextBooking({
  slug,
  className,
  children,
}: {
  slug?: string;
  className?: string;
  /** Lo que va en su lugar si no hay turno para mostrar. */
  children?: React.ReactNode;
}) {
  const { data, expects } = usePlayerBookings();
  const b = nextBooking(data?.bookings ?? [], slug);
  if (!b) return expects(slug) ? <Skeleton className={cn('h-[88px] rounded-[var(--radius)]', className)} /> : children;
  const tz = b.club.timezone;
  const { weekday, day } = dayParts(localDate(b.startsAt, tz));
  return (
    <Card className={cn('text-foreground', className)}>
      <Link href="/mis-turnos" className={cn('flex items-center gap-3 rounded-[inherit] p-3', press)}>
        <span
          aria-hidden
          className="flex h-14 w-[50px] shrink-0 flex-col items-center justify-center rounded-xl bg-primary leading-none text-primary-foreground"
        >
          <span className="text-xs font-bold uppercase">{weekday}</span>
          <span className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold">{day}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] text-muted-foreground">
            {b.status === 'pending_approval'
              ? 'Tu turno, sin confirmar'
              : slug
                ? 'Ya tenés turno acá'
                : 'Tu próximo turno'}
          </span>
          <b className="block leading-snug">
            {relativeDay(b.startsAt, tz)} a las {formatTime(b.startsAt, tz)}
          </b>
          <span className="block truncate text-sm text-muted-foreground">
            {slug ? `${courtLabel(b)} · hasta las ${formatTime(b.endsAt, tz)}` : `${b.club.name} · ${courtLabel(b)}`}
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </Card>
  );
}
