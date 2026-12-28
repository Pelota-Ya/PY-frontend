import { Button } from '@/components/ui-pasto';
import { loginHref } from '@/lib/return-path';

export function SignedOut({ back, children }: { back: '/mis-turnos' | '/cuenta'; children: React.ReactNode }) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <p className="text-muted-foreground">{children}</p>
      {/* Carga completa, no <Link>: ver AccountOffer (el botón de Google y la Referrer-Policy del turno). */}
      <Button onClick={() => window.location.assign(loginHref(back))}>Entrar o crear cuenta</Button>
    </div>
  );
}
