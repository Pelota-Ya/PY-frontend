import { BottomBar, Card, Skeleton, SkeletonLine } from '@/components/ui-pasto';

/**
 * Perfil del club mientras carga: las mismas medidas que la página real (header con foto, aviso de hoy,
 * botones y la barra de abajo), así nada salta cuando llegan los datos. Es lo primero que ve quien abre el link.
 * Sin la lista de canchas: solo sale si el club deja elegirlas, y por defecto no.
 */
export function ClubPageSkeleton() {
  return (
    <main className="min-h-dvh pb-32">
      <p role="status" className="sr-only">
        Cargando el club…
      </p>
      <header className="flex min-h-60 flex-col justify-end bg-foreground px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-5">
        <div className="flex items-center gap-3">
          <div className="size-14 shrink-0 rounded-2xl bg-white/20" />
          <div className="min-w-0 flex-1">
            <SkeletonLine className="h-8 w-48 max-w-full" barClassName="bg-white/20 h-4/5" />
            <SkeletonLine className="mt-1 w-56 max-w-full" barClassName="bg-white/20" />
          </div>
        </div>
      </header>
      {/* Fila de deportes: la mayoría de los clubes tiene más de uno (fútbol y pádel). */}
      <div className="flex gap-2 overflow-hidden px-5 pt-4 pb-1">
        <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
        <Skeleton className="h-11 w-20 shrink-0 rounded-full" />
      </div>

      <div className="flex flex-col gap-3 px-5 pt-5">
        <Card className="flex items-center gap-2.5 p-3.5">
          <Skeleton className="size-5 shrink-0 rounded-full" />
          <div className="flex-1">
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-3/5 sm:hidden" />
          </div>
        </Card>

        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
        <SkeletonLine className="w-64 max-w-full" />
      </div>

      <BottomBar>
        <Skeleton className="h-[54px] w-full rounded-[var(--radius)]" />
      </BottomBar>
    </main>
  );
}
