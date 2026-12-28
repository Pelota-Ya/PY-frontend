'use client';

import { Check, Ticket } from 'lucide-react';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { GOOGLE_CLIENT_ID } from '@/components/account/google-button';
import { TrackView } from '@/components/track-view';
import { Button, ButtonLink, Card } from '@/components/ui-pasto';
import { usePlayer } from '@/hooks/use-player';
import { loadPlayer } from '@/lib/remember-player';
import { loginHref } from '@/lib/return-path';
import { flushBeforeLeaving, track } from '@/lib/track';

/**
 * Ofrece la cuenta recién cuando el turno ya está: antes de confirmar frena la reserva y parece obligatoria.
 * Solo a quien acaba de reservar en este navegador, no a quien abre el link compartido.
 */
export function AccountOffer() {
  const pathname = usePathname();
  // Se mide en la misma visita anónima del link del club: sirve para saber si la oferta funciona, no quién se registró.
  const { slug } = useParams<{ slug: string }>();
  const params = useSearchParams();
  const { player, isLoading } = usePlayer();
  if (isLoading || params.get('nueva') !== '1') return null;

  if (player) {
    // `cuenta=1`: vuelve de entrar desde acá. A quien ya tenía la sesión abierta no hace falta avisarle.
    const justJoined = params.get('cuenta') === '1';
    const link = (
      <ButtonLink href="/mis-turnos" variant={justJoined ? 'ghost' : 'ghostOnPrimary'}>
        <Ticket className="size-5" aria-hidden /> Ver mis turnos
      </ButtonLink>
    );
    if (!justJoined)
      return (
        <div className="flex flex-col gap-1.5">
          {link}
          <p className="text-center text-sm">Quedó guardado en tu cuenta.</p>
        </div>
      );
    return (
      <Card className="flex flex-col gap-3 p-4 text-sm text-foreground">
        <TrackView slug={slug} name="account_ready" />
        <div role="status" className="flex items-center gap-3">
          <Check className="size-5 shrink-0 text-primary" aria-hidden />
          <span>
            {/* Dice lo que quedó en la cuenta: puede no ser el celular de este turno, o no haberse llegado a guardar. */}
            <b>Tu cuenta está lista.</b>{' '}
            {player.phone
              ? `La próxima vez reservás como ${player.name || 'vos'}, con el celular ${player.phone.replace(/^\+549/, '')}.`
              : 'Tu celular se guarda con la próxima reserva.'}
          </span>
        </div>
        {link}
      </Card>
    );
  }
  const booked = loadPlayer();
  if (!booked) return null;
  return (
    <Card className="flex flex-col gap-3 p-4 text-foreground">
      <TrackView slug={slug} name="account_offer_view" />
      <div>
        <h2 className="text-lg font-bold">Tené todos tus turnos en un solo lugar</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Guardá este turno y tus datos en una cuenta, {GOOGLE_CLIENT_ID ? 'con Google o con tu email' : 'con tu email'}
          : ves y cancelás desde cualquier celular, y la próxima reservás sin cargar nada. Es opcional.
        </p>
      </div>
      {/* Carga completa, no <Link>: si esta página se recargó, su Referrer-Policy (no-referrer) seguiría vigente en
          /login y el botón de Google no anda sin saber de qué sitio viene. */}
      <Button
        onClick={async () => {
          track(slug, 'account_offer_tapped');
          await flushBeforeLeaving();
          window.location.replace(loginHref(`${pathname}?nueva=1&cuenta=1`));
        }}
      >
        Guardar mis datos
      </Button>
    </Card>
  );
}
