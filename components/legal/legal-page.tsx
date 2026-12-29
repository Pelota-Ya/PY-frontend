import Link from 'next/link';
import { AccountScreen } from '@/components/account/account-screen';
import { SUPPORT_WHATSAPP, whatsappUrl } from '@/lib/whatsapp';

export const legalLink = 'font-semibold text-primary underline underline-offset-2';

/** Marco de Privacidad y Términos. Al cambiar un texto, actualizar la fecha. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <AccountScreen title={title} className="max-w-[680px] lg:max-w-[680px]">
      <p className="text-sm text-muted-foreground">Última actualización: {updated}</p>
      <div className="mt-4 flex flex-col gap-8">{children}</div>
    </AccountScreen>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 leading-relaxed [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Cómo escribirnos. Sin número cargado (ver lib/whatsapp.ts) queda el camino por el club. */
export function LegalContact({ message }: { message: string }) {
  const url = whatsappUrl(SUPPORT_WHATSAPP, message);
  if (!url) return <p>Hablá con el club donde reservaste, que nos hace llegar tu mensaje.</p>;
  return (
    <p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${legalLink} inline-flex min-h-11 items-center`}
      >
        Escribinos por WhatsApp
      </a>
    </p>
  );
}

/** Aviso antes de dejar los datos. Abre en otra pestaña para no perder lo que ya se escribió. */
export function LegalConsent({ action }: { action: string }) {
  return (
    <p className="text-center text-sm leading-relaxed text-muted-foreground">
      {/* plural-ok: action es un texto ("Al confirmar"), no una cantidad */}
      {action} aceptás los{' '}
      <Link href="/terminos" target="_blank" className={legalLink}>
        términos de uso
      </Link>{' '}
      y la{' '}
      <Link href="/privacidad" target="_blank" className={legalLink}>
        política de privacidad
      </Link>
      .
    </p>
  );
}
