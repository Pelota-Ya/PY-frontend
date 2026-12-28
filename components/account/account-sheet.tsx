'use client';

import { ChevronRight, LogOut, Ticket, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useLeave } from '@/hooks/use-leave';
import type { PlayerAccount } from '@/lib/types/player';
import { Avatar } from './avatar';
import { UpcomingBadge } from './upcoming-badge';

const row =
  'flex min-h-13 w-full items-center gap-3 px-3 text-left text-base font-semibold outline-none transition duration-150 hover:bg-muted focus-visible:ring-4 focus-visible:ring-primary/30 disabled:opacity-60';

interface Props {
  player: PlayerAccount;
  /** Dónde se despliega en la compu: debajo del círculo. */
  position: { top: number; right: number };
  onClose: () => void;
  onLogout?: () => void;
}

/** Menú de la cuenta: hoja desde abajo en el celular, desplegable en la compu. */
export function AccountSheet({ player, position, onClose, onLogout }: Props) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const { leave, leaving, failed } = useLeave(() => {
    onLogout?.();
    onClose();
  });

  useEffect(() => {
    const el = dialog.current;
    const html = document.documentElement;
    const { overflow, scrollbarGutter } = html.style;
    // Sin la barra de desplazamiento la página se correría de lugar en la compu.
    if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = 'stable';
    html.style.overflow = 'hidden';
    if (!el?.open) el?.showModal();
    return () => {
      html.style.overflow = overflow;
      html.style.scrollbarGutter = scrollbarGutter;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Tu cuenta"
      style={{ '--menu-top': `${position.top}px`, '--menu-right': `${position.right}px` } as React.CSSProperties}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-dvh w-full max-w-none overflow-y-auto rounded-t-[22px] bg-popover p-0 text-popover-foreground shadow-xl duration-200 backdrop:bg-black/50 motion-safe:animate-in motion-safe:slide-in-from-bottom-8 lg:top-[var(--menu-top)] lg:right-[var(--menu-right)] lg:bottom-auto lg:left-auto lg:w-80 lg:rounded-xl lg:backdrop:bg-black/20 lg:motion-safe:slide-in-from-bottom-0 lg:motion-safe:fade-in"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:pb-3">
        <div className="flex items-center gap-3 border-b pb-4 pl-3">
          <Avatar player={player} className="lg:size-12 lg:text-xl" />
          <div className="min-w-0 flex-1">
            {player.name && <p className="line-clamp-2 text-lg leading-tight font-bold break-words">{player.name}</p>}
            <p className="truncate text-sm text-muted-foreground">{player.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar el menú"
            className="grid size-11 shrink-0 place-items-center self-start rounded-full outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {/* replace: el menú ocupa una entrada del historial; así "atrás" vuelve a la página y no a esa entrada. */}
        <div className="divide-y">
          {pathname !== '/mis-turnos' && (
            <Link href="/mis-turnos" replace className={row}>
              <Ticket className="size-5 text-primary" aria-hidden />
              Mis turnos
              <UpcomingBadge />
            </Link>
          )}
          {pathname !== '/cuenta' && (
            <Link href="/cuenta" replace className={row}>
              <UserRound className="size-5 text-primary" aria-hidden />
              Tu cuenta
              <ChevronRight className="ml-auto size-5 text-muted-foreground" aria-hidden />
            </Link>
          )}
          <button type="button" disabled={leaving} onClick={leave} className={`${row} text-destructive`}>
            <LogOut className="size-5" aria-hidden />
            {leaving ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
          {failed && (
            <p role="alert" className="px-3 pt-1 pb-2 text-sm font-semibold text-destructive">
              No pudimos cerrar la sesión. Probá de nuevo.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
