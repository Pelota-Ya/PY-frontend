import { Skeleton, SkeletonLine } from '@/components/ui-pasto';

/** Mientras llegan los clubes: el buscador, los deportes y dos tarjetas, con el alto de los reales. */
export function ClubFinderSkeleton() {
  return (
    <>
      <div role="status" className="sr-only">
        Cargando los clubes…
      </div>
      <div aria-hidden className="bg-foreground pb-7">
        <div className="mx-auto max-w-[1120px] px-5 lg:px-10">
          <div className="h-14 max-w-[760px] rounded-[var(--radius)] bg-white/15 lg:h-16" />
        </div>
      </div>
      <div aria-hidden className="mx-auto max-w-[1120px] px-5 pb-10 lg:px-10">
        <div className="flex gap-2 overflow-hidden pt-4">
          {[76, 84, 76].map((w, i) => (
            <Skeleton key={i} className="h-11 shrink-0 rounded-full" style={{ width: w }} />
          ))}
        </div>
        <SkeletonLine className="mt-3 h-11 w-20" barClassName="h-3" />
        <div className="mt-2 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`flex flex-col gap-3 rounded-[calc(var(--radius)+4px)] border bg-card p-4 ${i === 2 ? 'max-md:hidden' : ''}`}
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 shrink-0 rounded-[var(--radius)]" />
                <div className="flex-1">
                  <SkeletonLine className="h-7 w-44" />
                  <SkeletonLine className="h-[18px] w-36" />
                </div>
              </div>
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-16 rounded-lg" />
                <Skeleton className="h-6 w-12 rounded-lg" />
              </div>
              <div>
                <SkeletonLine className="h-4 w-20" />
                <div className="mt-1.5 flex gap-1.5">
                  {[0, 1, 2].map((j) => (
                    <Skeleton key={j} className="h-11 w-16 rounded-[10px]" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
