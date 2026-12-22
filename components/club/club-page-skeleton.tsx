import { SlotGridSkeleton } from '@/components/booking/booking-skeletons';
import { BottomBar, Skeleton, SkeletonLine } from '@/components/ui-pasto';
import { cn } from '@/lib/utils';
import { CLUB_COLUMN } from './club-column';
import { TodayFreeSkeleton } from './today-free';

/**
 * El link del club mientras carga: las mismas medidas que la página real (header con foto, deportes, aviso de hoy,
 * días, horarios y la barra de abajo), así nada salta cuando llegan los datos. Es lo primero que ve quien abre el link.
 */
export function ClubPageSkeleton() {
  return (
    <main className="min-h-dvh pb-44">
      <p role="status" className="sr-only">
        Cargando el club…
      </p>
      <header className="flex min-h-60 flex-col justify-end bg-foreground px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-5 lg:min-h-72">
        <div className={cn('flex items-center gap-3', CLUB_COLUMN)}>
          <div className="size-14 shrink-0 rounded-2xl bg-white/20 lg:size-16" />
          <div className="min-w-0 flex-1">
            <SkeletonLine className="h-8 w-48 max-w-full" barClassName="bg-white/20 h-4/5" />
            <SkeletonLine className="mt-1 w-56 max-w-full" barClassName="bg-white/20" />
          </div>
        </div>
      </header>

      <div className={cn('flex flex-col gap-3 px-5 pt-4', CLUB_COLUMN)}>
        {/* Fila de deportes: la mayoría de los clubes tiene más de uno (fútbol y pádel). */}
        <div className="flex gap-2 overflow-hidden">
          <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-20 shrink-0 rounded-full" />
        </div>
        <TodayFreeSkeleton />
      </div>

      <div className={cn('flex gap-2 overflow-hidden px-5 pt-4 pb-1', CLUB_COLUMN)}>
        {/* Hoy + 14 días: la ventana de reserva por defecto (en el celular se ven 6, el resto queda cortado). */}
        {Array.from({ length: 15 }, (_, i) => (
          <Skeleton key={i} className="h-[68px] w-[52px] shrink-0 rounded-[var(--radius)]" />
        ))}
      </div>
      <div className={cn('px-5', CLUB_COLUMN)}>
        <SlotGridSkeleton />
        <SkeletonLine className="mt-4 w-56" />
      </div>

      <BottomBar>
        <div className={cn(CLUB_COLUMN, 'lg:px-5')}>
          <div className="mb-2.5 flex min-h-[46px] items-center">
            <SkeletonLine className="w-40" />
          </div>
          <Skeleton className="h-[54px] w-full rounded-[var(--radius)]" />
        </div>
      </BottomBar>
    </main>
  );
}
