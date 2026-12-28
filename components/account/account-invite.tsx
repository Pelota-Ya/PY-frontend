'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { usePlayer } from '@/hooks/use-player';
import { loginHref } from '@/lib/return-path';
import { cn } from '@/lib/utils';

/** Al confirmar sin sesión: ofrece entrar y vuelve acá con el mismo turno elegido. */
export function AccountInvite() {
  const { player, isLoading } = usePlayer();
  const here = `${usePathname()}?${useSearchParams()}`;
  if (player) return null;
  return (
    <div className={cn('mt-4 flex items-center justify-between gap-x-3 text-sm', isLoading && 'invisible')}>
      <span className="min-w-0 flex-1 text-muted-foreground">
        Con una cuenta no cargás tus datos cada vez. Es opcional.
      </span>
      {/* replace: después de reservar, "atrás" no tiene que caer en esta pantalla con el horario ya ocupado.
          Carga completa: el botón de Google lo necesita (ver AccountOffer). */}
      <button
        type="button"
        onClick={() => window.location.replace(loginHref(here))}
        className="inline-flex min-h-11 shrink-0 items-center font-semibold text-primary underline underline-offset-2"
      >
        Entrar o crearla
      </button>
    </div>
  );
}
