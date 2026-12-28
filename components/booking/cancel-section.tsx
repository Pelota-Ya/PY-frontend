'use client';

import { AlertTriangle } from 'lucide-react';
import { useId, useState } from 'react';
import { Button, Card } from '@/components/ui-pasto';
import { ApiError } from '@/lib/api-client';
import { canCancelOnline } from '@/lib/booking-status';
import { formatDayShort, formatTime, localDate, courtLabel } from '@/lib/format';
import type { PublicBooking } from '@/lib/types/public';
import { cn } from '@/lib/utils';

/** Link de teléfono del club: en el celular, un toque y llama. */
export function ClubPhoneLink({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone}`} className="-my-3.5 inline-block py-3.5 font-bold underline">
      {phone}
    </a>
  );
}

/** Cancelar la reserva: una pendiente siempre; una confirmada, hasta el límite de la política del club. */
export function CancelSection({
  b,
  onCancel,
  tone = 'onPrimary',
}: {
  b: PublicBooking;
  onCancel: () => Promise<void>;
  /** row: al pie de una tarjeta (Mis turnos), en un renglón y sin tarjeta propia. */
  tone?: 'onPrimary' | 'light' | 'row';
}) {
  const titleId = useId();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tz = b.club.timezone;
  const pending = b.status === 'pending_approval';
  const what = pending ? 'reserva' : 'turno';
  const isRow = tone === 'row';
  const until = `${formatDayShort(localDate(b.cancellableUntil, tz))} a las ${formatTime(b.cancellableUntil, tz)}`;
  const muted = tone !== 'onPrimary' ? 'text-muted-foreground' : 'opacity-90';

  if (!canCancelOnline(b)) {
    return (
      <p className={cn('text-sm', muted, !isRow && 'px-1 text-center')}>
        Ya pasó el plazo para cancelar online. Si no podés ir, avisale al club
        {b.club.phone && (
          <>
            {' '}
            al <ClubPhoneLink phone={b.club.phone} />
          </>
        )}
        .
      </p>
    );
  }
  return (
    <div>
      {!asking ? (
        <div
          className={cn('flex items-center text-sm', muted, isRow ? 'justify-between gap-3' : 'flex-col text-center')}
        >
          <p>
            {isRow
              ? pending
                ? 'Todavía podés cancelarlo gratis'
                : `Gratis hasta el ${until}`
              : `¿No podés ir? Cancelar es gratis${pending ? '' : ` hasta el ${until}`}.`}
          </p>
          <button
            type="button"
            className={cn(
              'inline-flex min-h-11 items-center font-bold underline',
              isRow ? 'pl-3 text-destructive' : 'px-3',
            )}
            onClick={() => setAsking(true)}
          >
            Cancelar{isRow ? <span className="sr-only"> {what}</span> : ` ${what}`}
          </button>
        </div>
      ) : (
        <Card
          className={cn('text-foreground', isRow ? 'border-0' : 'p-4')}
          role="alertdialog"
          aria-labelledby={titleId}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-6 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 id={titleId} className="text-xl font-bold">
                ¿Cancelar tu {what}?
              </h2>
              <p className="text-sm text-muted-foreground">
                {formatDayShort(localDate(b.startsAt, tz))} a las {formatTime(b.startsAt, tz)} · {courtLabel(b)}. El
                horario queda libre para otro equipo.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              variant="danger"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  await onCancel();
                } catch (e) {
                  setError(e instanceof ApiError ? e.message : 'No pudimos cancelar. Probá de nuevo.');
                  setBusy(false);
                }
              }}
            >
              {busy ? 'Cancelando…' : `Sí, cancelar ${what}`}
            </Button>
            <Button variant="ghost" onClick={() => setAsking(false)}>
              No, volver
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
