import { MessageCircle, PauseCircle } from 'lucide-react';
import { buttonVariants } from '@/components/ui-pasto';
import { ApiError } from '@/lib/api-client';
import { cn } from '@/lib/utils';

/** Datos del 410 CLUB_SUSPENDED: el mensaje (con el nombre del club) y su WhatsApp, si lo tiene. */
export const SUSPENDED_TITLE = 'Reservas online pausadas · Cancha Ya';

export type Suspended = { message: string; phone: string | null };

export function suspendedFrom(e: unknown): Suspended | null {
  if (!(e instanceof ApiError) || e.status !== 410) return null;
  const phone = e.details?.phone;
  return { message: e.message, phone: typeof phone === 'string' ? phone : null };
}

/**
 * Club suspendido: el link está bien, el club solo no toma reservas online por ahora. Antes se mostraba
 * "No encontramos ese club" y el jugador pensaba que le habían pasado mal el link. Con el WhatsApp, puede reservar igual.
 */
export function ClubSuspended({ message, phone, withTitle }: Suspended & { withTitle?: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      {/* En las pantallas cliente (reservar, confirmar) la pestaña seguía con el título del club activo. */}
      {withTitle && <title>{SUSPENDED_TITLE}</title>}
      <div className="grid size-[92px] place-items-center rounded-full bg-secondary text-primary">
        <PauseCircle className="size-11" aria-hidden />
      </div>
      <h1 className="text-[34px] leading-none font-bold">Reservas online pausadas</h1>
      <p className="max-w-sm text-[17px] text-muted-foreground">{message}</p>
      {phone && (
        <a
          href={`https://wa.me/${phone.replace(/\D/g, '')}`}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants(), 'max-w-sm')}
        >
          <MessageCircle className="size-5" aria-hidden />
          Escribir por WhatsApp
        </a>
      )}
    </main>
  );
}
