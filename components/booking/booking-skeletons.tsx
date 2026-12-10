import { BottomBar, Card, Skeleton, SkeletonLine } from '@/components/ui-pasto';
import { cn } from '@/lib/utils';

/*
 * Pantallas de la reserva mientras cargan. Cada una copia las medidas de la pantalla real (encabezado, tira de días,
 * grilla, formulario) para que nada salte cuando llegan los datos.
 */

function Loading({ children }: { children: string }) {
  return (
    <p role="status" className="sr-only">
      {children}
    </p>
  );
}

/** El botón de volver del encabezado. */
const BackButton = () => <Skeleton className="size-11 shrink-0 rounded-xl" />;

/** Los horarios del día, mientras se buscan: mañana, tarde y noche, como un día típico (la grilla real tiene 3 columnas). */
export function SlotGridSkeleton() {
  return (
    <div>
      <Loading>Buscando horarios…</Loading>
      {[6, 6, 6].map((n, s) => (
        <div key={s}>
          <SkeletonLine className="mt-5 mb-2 w-32" />
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: n }, (_, i) => (
              <Skeleton key={i} className="h-[58px] rounded-[var(--radius)]" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** "Elegí tu turno": encabezado, días, grilla y la barra de abajo. */
export function BookingPickerSkeleton() {
  return (
    <main className="min-h-dvh pb-44">
      <header className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <BackButton />
        <div>
          <SkeletonLine className="h-8 w-40" />
          <SkeletonLine className="w-48" />
        </div>
      </header>
      {/* Deportes: igual que en el perfil, se asume más de uno. */}
      <div className="flex gap-2 overflow-hidden px-5 pb-3">
        <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
        <Skeleton className="h-11 w-20 shrink-0 rounded-full" />
      </div>
      <div className="flex gap-2 overflow-hidden px-5 pb-1">
        {/* Hoy + 14 días: la ventana de reserva por defecto (en el celular se ven 6, el resto queda cortado). */}
        {Array.from({ length: 15 }, (_, i) => (
          <Skeleton key={i} className="h-[68px] w-[52px] shrink-0 rounded-[var(--radius)]" />
        ))}
      </div>
      <div className="px-5">
        <SlotGridSkeleton />
        <SkeletonLine className="mt-4 w-56" />
      </div>
      <BottomBar>
        <div className="py-3">
          <SkeletonLine className="mx-auto w-40" />
        </div>
      </BottomBar>
    </main>
  );
}

// Relleno de skeleton, sin borde: una caja blanca con borde parece un campo para tocar.
const field = 'h-[52px] rounded-[var(--radius)] bg-skeleton motion-safe:animate-pulse';

/** "Confirmá tu turno": resumen, nombre, celular, turno fijo y el botón. */
export function ConfirmSkeleton() {
  return (
    <main className="min-h-dvh px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
      <Loading>Preparando tu reserva…</Loading>
      <header className="flex items-center gap-3 pb-4">
        <BackButton />
        <SkeletonLine className="h-[39px] w-52" />
      </header>
      <Card className="border-slot-free-border bg-secondary px-4 py-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex justify-between gap-4 border-b border-dashed border-border py-2.5 last:border-0">
            <SkeletonLine className="h-6 w-16" />
            {/* "Cuándo" y "Dónde" ocupan dos renglones en 320 px; desde 375 entran en uno. */}
            <div className="flex flex-col items-end">
              <SkeletonLine className="h-6 w-40" />
              {i < 2 && <SkeletonLine className="h-6 w-16 min-[375px]:hidden" />}
            </div>
          </div>
        ))}
      </Card>
      <div className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <SkeletonLine className="w-24" />
          <div className={field} />
        </div>
        <div className="flex flex-col gap-1.5">
          <SkeletonLine className="w-20" />
          <div className={field} />
          {/* La ayuda del celular entra en un renglón desde 375 px; más angosto, ocupa dos. */}
          <div>
            <SkeletonLine className="w-72 max-w-full" />
            <SkeletonLine className="w-1/3 min-[375px]:hidden" />
          </div>
        </div>
        <div className="flex gap-3 rounded-[var(--radius)] border-[1.5px] bg-card p-3.5">
          <Skeleton className="mt-0.5 size-5 shrink-0" />
          <div className="flex flex-1 flex-col gap-0.5">
            <div>
              <SkeletonLine />
              <SkeletonLine className="w-2/5 sm:hidden" />
            </div>
            <div>
              <SkeletonLine />
              <SkeletonLine className="w-1/3 sm:hidden" />
            </div>
          </div>
        </div>
        {/* "Podés cancelar sin cargo hasta el…": dos renglones en el celular, uno desde sm. */}
        <div>
          <SkeletonLine className="w-full" />
          <SkeletonLine className="w-1/2 sm:hidden" />
        </div>
        <Skeleton className="h-[54px] w-full rounded-[var(--radius)]" />
      </div>
    </main>
  );
}

/** El turno reservado: pantalla verde con el resumen y los botones (lo que ve el jugador al confirmar). */
export function BookingDoneSkeleton() {
  const onPrimary = 'bg-primary-foreground/20';
  return (
    <main className="min-h-dvh bg-primary pb-10">
      <Loading>Cargando tu turno…</Loading>
      <header className="flex min-h-11 items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <Skeleton className={cn('size-11 shrink-0 rounded-xl', onPrimary)} />
        <SkeletonLine className="w-36" barClassName={onPrimary} />
      </header>
      <div className="flex flex-col items-center px-6 pt-4">
        <Skeleton className={cn('size-[92px] rounded-full', onPrimary)} />
        <SkeletonLine className="mt-5 h-10 w-40" barClassName={cn('h-4/5', onPrimary)} />
        <SkeletonLine className="mt-2 h-[25px] w-72 max-w-full" barClassName={onPrimary} />
        <SkeletonLine className="h-[25px] w-48 sm:hidden" barClassName={onPrimary} />
      </div>
      <div className="mt-6 px-5">
        <Card className="px-4 py-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between border-b border-dashed border-border py-2.5 last:border-0">
              <SkeletonLine className="h-6 w-28" />
              <SkeletonLine className="h-6 w-20" />
            </div>
          ))}
        </Card>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 px-5">
        <Skeleton className={cn('h-[54px] rounded-[var(--radius)]', onPrimary)} />
        <div className="grid grid-cols-2 gap-2.5">
          <Skeleton className={cn('h-[54px] rounded-[var(--radius)]', onPrimary)} />
          <Skeleton className={cn('h-[54px] rounded-[var(--radius)]', onPrimary)} />
        </div>
      </div>
    </main>
  );
}
