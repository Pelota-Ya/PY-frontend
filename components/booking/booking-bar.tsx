import { CLUB_COLUMN } from '@/components/club/club-column';
import { BottomBar, Button, ButtonLink } from '@/components/ui-pasto';
import { cn } from '@/lib/utils';
import { formatDayShort, formatDuration, formatPrice, formatTime, localDate } from '@/lib/format';

interface Choice {
  startsAt: string;
  /** Cancha (si el jugador la elige) o deporte. */
  what: string;
  slotMinutes?: number;
  price: number;
  href: string;
}

/**
 * Barra de abajo con el turno elegido y "Continuar". Mismo alto con o sin horario elegido: no salta al tocar uno.
 * En la compu va en la columna del club (a todo el ancho el botón se estiraba de punta a punta).
 */
export function BookingBar({ choice, timezone }: { choice: Choice | null; timezone: string }) {
  return (
    <BottomBar>
      {/* lg:px-5: mismo borde que el contenido de la columna (la barra ya trae su padding en el celular). */}
      <div className={cn(CLUB_COLUMN, 'lg:px-5')}>
        <div className="mb-2.5 flex min-h-[46px] items-center justify-between">
          {choice ? (
            <>
              <div>
                <p className="font-bold">
                  {formatDayShort(localDate(choice.startsAt, timezone))} · {formatTime(choice.startsAt, timezone)}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  {choice.what}
                  {choice.slotMinutes ? ` · ${formatDuration(choice.slotMinutes)}` : ''}
                </p>
              </div>
              <p className="font-[family-name:var(--font-display)] text-[22px] font-extrabold tabular-nums">
                {formatPrice(choice.price)}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Elegí un horario libre</p>
          )}
        </div>
        {choice ? <ButtonLink href={choice.href}>Continuar</ButtonLink> : <Button disabled>Continuar</Button>}
      </div>
    </BottomBar>
  );
}
