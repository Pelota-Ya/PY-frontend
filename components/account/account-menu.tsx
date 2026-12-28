'use client';

import { Ticket, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useOverlayHistory } from '@/hooks/use-overlay-history';
import { usePlayer } from '@/hooks/use-player';
import { playerInitials } from '@/lib/player-initials';
import { loginHref } from '@/lib/return-path';
import { cn } from '@/lib/utils';
import { AccountSheet } from './account-sheet';

const focusRing = 'outline-none focus-visible:ring-4';
const pill = cn(
  'inline-flex h-11 items-center gap-1.5 rounded-full border border-white/30 bg-black/38 px-3 text-sm font-bold whitespace-nowrap text-white transition duration-150 hover:bg-black/55 focus-visible:ring-white/60 sm:px-4',
  focusRing,
);

interface Props {
  /** Solo el círculo, para fondo claro (Mis turnos). Sin sesión no muestra nada: esa pantalla ya ofrece entrar. */
  onLight?: boolean;
  /** Al cerrar sesión, además de salir (en confirmar: vaciar los datos cargados). */
  onLogout?: () => void;
  /** Mientras se está reservando no se cambia de cuenta. */
  disabled?: boolean;
  /** Lo que acompaña a "Entrar" y deja su lugar cuando hay sesión. */
  children?: React.ReactNode;
}

/** Accesos de la cabecera: "Entrar" o, con sesión, "Mis turnos" y el círculo que abre el menú de la cuenta. */
export function AccountMenu(props: Props) {
  // useSearchParams pide un Suspense en las páginas estáticas; el hueco evita que la cabecera salte.
  return (
    <Suspense fallback={<div className="h-11" />}>
      <Access {...props} />
    </Suspense>
  );
}

function Access({ onLight = false, onLogout, disabled, children }: Props) {
  const { player, isFirstLoad } = usePlayer();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const menu = useOverlayHistory();
  // El círculo o, después de cerrar sesión, "Entrar": ahí vuelve el foco al cerrar el menú.
  const trigger = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const wasOpen = useRef(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });
  useEffect(() => {
    if (wasOpen.current && !menu.open) trigger.current?.focus();
    wasOpen.current = menu.open;
  }, [menu.open]);

  if (!player) {
    if (onLight) return null;
    return (
      <div className={cn('flex items-center gap-1 sm:gap-2', isFirstLoad && 'invisible')}>
        {/* Carga completa, no <Link>: el botón de Google lo necesita (ver AccountOffer). */}
        <a
          ref={trigger}
          href={loginHref(query ? `${pathname}?${query}` : pathname)}
          className={cn(pill, disabled && 'pointer-events-none opacity-60')}
        >
          <UserRound className="size-[18px]" aria-hidden />
          Entrar
        </a>
        {children}
      </div>
    );
  }

  function open(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({ top: rect.bottom + 8, right: document.documentElement.clientWidth - rect.right });
    menu.show();
  }

  return (
    <div className="flex items-center gap-2">
      {!onLight && (
        <Link href="/mis-turnos" className={pill}>
          <Ticket className="size-[18px] max-[359px]:hidden" aria-hidden />
          Mis turnos
        </Link>
      )}
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        onClick={open}
        aria-label={`Menú de tu cuenta, ${player.name || player.email}`}
        aria-haspopup="dialog"
        aria-expanded={menu.open}
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-full font-[family-name:var(--font-display)] text-lg font-bold transition duration-150 active:scale-[0.97] disabled:opacity-60',
          focusRing,
          onLight
            ? 'bg-primary text-primary-foreground focus-visible:ring-primary/30'
            : 'bg-white text-secondary-foreground focus-visible:ring-white/60',
        )}
      >
        {playerInitials(player)}
      </button>
      {menu.open && <AccountSheet player={player} position={position} onClose={menu.hide} onLogout={onLogout} />}
    </div>
  );
}
