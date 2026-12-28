'use client';

import { NextBooking } from '@/components/account/next-booking';
import { usePlayer } from '@/hooks/use-player';
import { cn } from '@/lib/utils';

/** Debajo del título: el próximo turno de la cuenta o, sin sesión, que se puede reservar sin crearla. */
export function HomeIntro() {
  const { player } = usePlayer();
  return (
    <NextBooking className="mt-4 mb-4 max-w-[470px]">
      {/* Con sesión no aporta, pero guarda su lugar: el buscador no salta. */}
      <p className={cn('mt-2 pb-5 text-white/80 lg:text-lg', player && 'invisible')}>
        Sin app. Con cuenta o sin cuenta.
      </p>
    </NextBooking>
  );
}
