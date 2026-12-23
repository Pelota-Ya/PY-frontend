'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { usePlayer } from '@/hooks/use-player';
import { loginHref } from '@/lib/return-path';

/** Link de la portada: entrar o, con sesión, ver sus turnos. */
export function AccountNavLink() {
  const { player } = usePlayer();
  return (
    <Link
      href={player ? '/mis-turnos' : '/login'}
      className="inline-flex h-11 items-center px-2 text-[15px] font-semibold text-white/85"
    >
      {player ? 'Mis turnos' : 'Entrar'}
    </Link>
  );
}

/** Al confirmar el turno: ofrece entrar (y vuelve acá con el mismo turno elegido) o muestra con qué cuenta está. */
export function AccountBar({ onLogout, disabled }: { onLogout: () => void; disabled: boolean }) {
  const { player, isLoading, logout } = usePlayer();
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const here = `${usePathname()}?${useSearchParams()}`;
  const action = 'inline-flex min-h-11 shrink-0 items-center font-semibold text-primary underline underline-offset-2';
  async function leave() {
    setLeaving(true);
    setFailed(false);
    try {
      await logout();
      onLogout();
    } catch {
      setFailed(true);
    }
    setLeaving(false);
  }
  return (
    <div className={`mt-4 flex flex-wrap items-center justify-between gap-x-3 text-sm ${isLoading ? 'invisible' : ''}`}>
      {player ? (
        <>
          <span className="min-w-0 flex-1 truncate">
            Entraste como <b>{player.name || player.email}</b>
          </span>
          <button type="button" className={action} disabled={disabled || leaving} onClick={leave}>
            {leaving ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
          {failed && (
            <p role="alert" className="w-full font-semibold text-destructive">
              No pudimos cerrar la sesión. Probá de nuevo.
            </p>
          )}
        </>
      ) : (
        <>
          <span className="min-w-0 flex-1 text-muted-foreground">
            Con una cuenta no cargás tus datos cada vez. Es opcional.
          </span>
          {/* replace: después de reservar, "atrás" no tiene que caer en esta pantalla con el horario ya ocupado. */}
          <Link href={loginHref(here)} replace className={action}>
            Entrar o crearla
          </Link>
        </>
      )}
    </div>
  );
}
