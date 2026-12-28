import { Zap } from 'lucide-react';
import { Card, Skeleton, SkeletonLine } from '@/components/ui-pasto';
import { formatTime, type groupByTime } from '@/lib/format';

/** "Hoy quedan N horarios libres". Va solo con hoy elegido; si no queda ninguno, lo dice el aviso del día. */
export function TodayFree({ options, timezone }: { options: ReturnType<typeof groupByTime>; timezone: string }) {
  const free = options.filter((o) => o.free.length > 0);
  if (free.length === 0) return null;
  return (
    <Card className="mt-4 flex items-center gap-2.5 p-3.5 text-[13px]">
      <Zap className="size-5 shrink-0 text-primary" aria-hidden />
      <p>
        <b>{free.length === 1 ? 'Hoy queda 1 horario libre.' : `Hoy quedan ${free.length} horarios libres.`}</b>{' '}
        <span className="text-muted-foreground">
          {free.length === 1 ? 'Es a las' : 'El primero a las'} {formatTime(free[0].startsAt, timezone)}.
        </span>
      </p>
    </Card>
  );
}

export function TodayFreeSkeleton() {
  return (
    <Card className="mt-4 flex items-center gap-2.5 p-3.5">
      <Skeleton className="size-5 shrink-0 rounded-full" />
      <div className="flex-1">
        <SkeletonLine className="w-full" />
        <SkeletonLine className="w-3/5 sm:hidden" />
      </div>
    </Card>
  );
}
