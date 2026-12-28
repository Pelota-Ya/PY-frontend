'use client';

import { LogOut, Pencil, Ticket } from 'lucide-react';
import Link from 'next/link';
import { AccountForm } from '@/components/account/account-form';
import { AccountScreen } from '@/components/account/account-screen';
import { Avatar } from '@/components/account/avatar';
import { LoadError } from '@/components/account/load-error';
import { SignedOut } from '@/components/account/signed-out';
import { UpcomingBadge } from '@/components/account/upcoming-badge';
import { Button, Card, press, SectionLabel, Skeleton } from '@/components/ui-pasto';
import { useLeave } from '@/hooks/use-leave';
import { useOverlayHistory } from '@/hooks/use-overlay-history';
import { usePlayer } from '@/hooks/use-player';
import type { PlayerAccount } from '@/lib/types/player';
import { cn } from '@/lib/utils';

export function AccountPage() {
  const { player, isLoading, failed, refetch } = usePlayer();
  // Con historial: "atrás" vuelve de "Tus datos" a la cuenta y no sale de la pantalla.
  const editing = useOverlayHistory();

  if (player && editing.open) {
    return (
      <AccountScreen title="Tus datos" onBack={editing.hide}>
        <AccountForm key={player.email} player={player} onSaved={editing.hide} />
      </AccountScreen>
    );
  }
  return (
    <AccountScreen title="Tu cuenta">
      {player ? (
        <Account player={player} onEdit={editing.show} />
      ) : isLoading ? (
        <div role="status" aria-label="Cargando tu cuenta" className="mt-3 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-[60px] rounded-full" />
            <Skeleton className="h-10 flex-1" />
          </div>
          <Skeleton className="h-[141px]" />
          <Skeleton className="h-[54px]" />
        </div>
      ) : failed ? (
        <LoadError onRetry={() => refetch()}>
          No pudimos cargar tu cuenta. Revisá tu conexión y probá de nuevo.
        </LoadError>
      ) : (
        <SignedOut back="/cuenta">Entrá a tu cuenta para ver y cambiar tus datos.</SignedOut>
      )}
    </AccountScreen>
  );
}

const card = cn('flex min-h-14 w-full items-center gap-3 px-4 text-left font-semibold', press);

function Account({ player, onEdit }: { player: PlayerAccount; onEdit: () => void }) {
  const { leave, leaving, failed } = useLeave();
  const rows = [
    ['Nombre', player.name || 'Agregá tu nombre'],
    ['Celular', player.phone?.replace(/^\+549/, '') ?? 'Agregá tu celular'],
    ['Email', player.email],
  ];
  return (
    <>
      <div className="mt-3 flex items-center gap-3">
        <Avatar player={player} />
        <div className="min-w-0">
          {player.name && <p className="text-lg leading-tight font-bold break-words">{player.name}</p>}
          <p className="text-sm break-all text-muted-foreground">{player.email}</p>
        </div>
      </div>
      <Card className="mt-4 px-4 py-1">
        <dl>
          {rows.map(([k, v]) => (
            <div
              key={k}
              className="flex flex-wrap justify-between gap-x-4 border-b border-dashed border-border py-3 last:border-0"
            >
              <dt className="shrink-0 text-muted-foreground">{k}</dt>
              <dd className="min-w-0 text-right font-bold [overflow-wrap:anywhere]">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Button variant="ghost" className="mt-3" onClick={onEdit}>
        <Pencil className="size-5" aria-hidden /> Cambiar nombre o celular
      </Button>
      <p className="mt-2 text-sm text-muted-foreground">Con estos datos reservás sin escribirlos cada vez.</p>

      {/* En la compu, Mis turnos ya está en la barra de arriba. */}
      <div className="lg:hidden">
        <SectionLabel>Tus turnos</SectionLabel>
        <Card>
          <Link href="/mis-turnos" className={card}>
            <Ticket className="size-5 text-primary" aria-hidden /> Mis turnos
            <UpcomingBadge />
          </Link>
        </Card>
      </div>
      <Card className="mt-3 lg:mt-6">
        <button type="button" disabled={leaving} onClick={leave} className={cn(card, 'text-destructive')}>
          <LogOut className="size-5" aria-hidden /> {leaving ? 'Cerrando…' : 'Cerrar sesión'}
        </button>
      </Card>
      {failed && (
        <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
          No pudimos cerrar la sesión. Probá de nuevo.
        </p>
      )}
    </>
  );
}
