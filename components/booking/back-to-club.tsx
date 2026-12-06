import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

/**
 * Salida de la pantalla del turno hacia el perfil del club (para reservar otro o ver el club). Sin cuenta no hay
 * "Mis turnos": este link es la única forma de seguir sin tocar el botón de atrás del celular.
 */
export function BackToClub({ slug, clubName, tone }: { slug: string; clubName: string; tone: 'onPrimary' | 'light' }) {
  const box = tone === 'onPrimary' ? 'border-primary-foreground/40' : 'bg-card';
  return (
    <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <Link href={`/${slug}`} className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-xl pr-2 font-bold">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl border ${box}`}>
          <ArrowLeft className="size-5" aria-hidden />
        </span>
        <span className="truncate">
          <span className="sr-only">Volver a </span>
          {clubName}
        </span>
      </Link>
    </header>
  );
}
