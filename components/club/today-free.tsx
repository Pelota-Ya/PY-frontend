import { Zap } from 'lucide-react';
import { Card, Skeleton, SkeletonLine } from '@/components/ui-pasto';
import { formatTime, groupByTime } from '@/lib/format';
import type { DayAvailability } from '@/lib/types/public';

/** "Hoy quedan N horarios libres": lo primero que mira quien abre el link. Si no se pudo saber, no se muestra. */
export function TodayFree({
  today,
  loading,
  timezone,
}: {
  today: DayAvailability | undefined;
  loading: boolean;
  timezone: string;
}) {
  if (loading) return <TodayFreeSkeleton />;
  if (!today) return null;
  const free = groupByTime(today).filter((o) => o.free.length > 0);
  return (
    <Card className="flex items-center gap-2.5 p-3.5 text-[13px]">
      <Zap className="size-5 shrink-0 text-primary" aria-hidden />
      {free.length > 0 ? (
        <p>
          <b>{free.length === 1 ? 'Hoy queda 1 horario libre.' : `Hoy quedan ${free.length} horarios libres.`}</b>{' '}
          <span className="text-muted-foreground">
            {free.length === 1 ? 'Es a las' : 'El primero a las'} {formatTime(free[0].startsAt, timezone)}.
          </span>
        </p>
      ) : (
        <p>
          <b>Hoy no quedan turnos.</b> <span className="text-muted-foreground">Mirá los próximos días.</span>
        </p>
      )}
    </Card>
  );
}

export function TodayFreeSkeleton() {
  return (
    <Card className="flex items-center gap-2.5 p-3.5">
      <Skeleton className="size-5 shrink-0 rounded-full" />
      <div className="flex-1">
        <SkeletonLine className="w-full" />
        <SkeletonLine className="w-3/5 sm:hidden" />
      </div>
    </Card>
  );
}
