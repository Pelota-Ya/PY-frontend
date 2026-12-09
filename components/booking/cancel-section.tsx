'use client';

import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { Button, Card } from '@/components/ui-pasto';
import { ApiError } from '@/lib/api-client';
import { canCancelOnline } from '@/lib/booking-status';
import { formatDayShort, formatTime, localDate, courtLabel } from '@/lib/format';
import { bookingsService } from '@/lib/services/public.service';
import type { PublicBooking } from '@/lib/types/public';

/** Link de teléfono del club: en el celular, un toque y llama. */
export function ClubPhoneLink({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone}`} className="font-bold underline">
      {phone}
    </a>
  );
}

/** Cancelar desde el link: una pendiente siempre; una confirmada, hasta el límite de la política del club. */
export function CancelSection({
  b,
  token,
  tone = 'onPrimary',
}: {
  b: PublicBooking;
  token: string;
  tone?: 'onPrimary' | 'light';
}) {
  const qc = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tz = b.club.timezone;
  const pending = b.status === 'pending_approval';
  const what = pending ? 'reserva' : 'turno';
  const muted = tone === 'light' ? 'text-muted-foreground' : 'opacity-90';

  if (!canCancelOnline(b)) {
    return (
      <p className={`mt-6 px-6 text-center text-sm ${muted}`}>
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
    <div className="mt-6 px-5">
      {!asking ? (
        <div className={`flex flex-col items-center text-center text-sm ${muted}`}>
          <p>
            ¿No podés ir? Cancelar es gratis
            {pending ? (
              '.'
            ) : (
              <>
                {' '}
                hasta el {formatDayShort(localDate(b.cancellableUntil, tz))} a las {formatTime(b.cancellableUntil, tz)}.
              </>
            )}
          </p>
          <button
            type="button"
            className="inline-flex min-h-11 items-center px-3 font-bold underline"
            onClick={() => setAsking(true)}
          >
            Cancelar {what}
          </button>
        </div>
      ) : (
        <Card className="p-4 text-foreground" role="alertdialog" aria-labelledby="cancel-title">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-6 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 id="cancel-title" className="text-xl font-bold">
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
                  const updated = await bookingsService.cancel(token);
                  qc.setQueryData(['booking', token], updated);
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
