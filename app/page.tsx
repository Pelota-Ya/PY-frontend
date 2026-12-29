import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { Suspense } from 'react';
import { AccountMenu } from '@/components/account/account-menu';
import { ClubFinder } from '@/components/landing/club-finder';
import { HomeIntro } from '@/components/landing/home-intro';
import { HowItWorks } from '@/components/landing/how-it-works';
import { ClubFinderSkeleton } from '@/components/landing/landing-skeleton';
import { Logo } from '@/components/landing/logo';
import { initialProvince, PROVINCE_COOKIE } from '@/lib/directory';
import { clubsService } from '@/lib/services/public.service';
import { SUPPORT_WHATSAPP, whatsappUrl } from '@/lib/whatsapp';

/** Landing: buscador de clubes. El título sale enseguida; los clubes llegan después (vienen en otro orden cada vez). */
export default function Home() {
  const join = whatsappUrl(SUPPORT_WHATSAPP, 'Hola, tengo un club y quiero sumarlo a Pelota Ya.');
  return (
    <main className="min-h-dvh">
      <header className="relative overflow-hidden bg-foreground text-white">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-12 -right-20 size-64 rounded-full border-2 border-white/10 lg:size-96"
        />
        <div className="relative mx-auto max-w-[1120px] px-5 pt-[max(1rem,env(safe-area-inset-top))] lg:px-10">
          <nav aria-label="Principal" className="flex h-14 items-center justify-between gap-3 lg:h-[72px]">
            <Logo className="lg:h-8" />
            <div className="flex items-center gap-1 lg:gap-4">
              <a
                href="#como-funciona"
                className="hidden h-11 items-center px-2 text-[15px] font-semibold text-white/85 sm:inline-flex"
              >
                Cómo funciona
              </a>
              <AccountMenu>
                <a
                  href={join ?? '#como-funciona'}
                  {...(join ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="inline-flex h-11 items-center rounded-full bg-white/12 px-3 text-sm font-bold whitespace-nowrap max-[359px]:hidden sm:px-4 lg:bg-accent lg:text-accent-foreground"
                >
                  Sumá tu club
                </a>
              </AccountMenu>
            </div>
          </nav>
          <h1 className="mt-6 max-w-[780px] font-[family-name:var(--font-display)] text-[44px] leading-[0.95] font-extrabold lg:mt-8 lg:text-[76px]">
            Encontrá tu club y <span className="text-accent">reservá</span>
          </h1>
          <HomeIntro />
        </div>
      </header>

      <Suspense fallback={<ClubFinderSkeleton />}>
        <Directory />
      </Suspense>

      <HowItWorks />
      <footer className="border-t border-white/15 bg-foreground text-white">
        <div className="mx-auto flex max-w-[1120px] flex-wrap gap-x-6 px-5 py-4 text-sm lg:px-10">
          <Link href="/privacidad" className="inline-flex min-h-11 items-center underline underline-offset-2">
            Política de privacidad
          </Link>
          <Link href="/terminos" className="inline-flex min-h-11 items-center underline underline-offset-2">
            Términos de uso
          </Link>
        </div>
      </footer>
    </main>
  );
}

async function Directory() {
  const result = await clubsService.list().catch(() => null);
  if (!result) {
    return (
      <Notice
        title="No pudimos cargar los clubes"
        text="Revisá tu conexión y probá de nuevo."
        action={
          <Link
            href="/"
            prefetch={false}
            className="mt-3 inline-flex h-11 items-center font-bold text-primary underline underline-offset-2"
          >
            Reintentar
          </Link>
        }
      />
    );
  }
  if (result.clubs.length === 0) {
    return (
      <Notice title="Pronto vas a encontrar los clubes acá" text="Estamos sumando los primeros clubes de la zona." />
    );
  }
  // Provincia según la conexión (la calcula Vercel, sin pedir permiso de ubicación). En local no viene.
  const [h, jar] = await Promise.all([headers(), cookies()]);
  const detected = h.get('x-vercel-ip-country') === 'AR' ? h.get('x-vercel-ip-country-region') : null;
  const province = initialProvince(result.clubs, { chosen: jar.get(PROVINCE_COOKIE)?.value, detected });
  return <ClubFinder clubs={result.clubs} defaultProvince={province} />;
}

function Notice({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <>
      <div className="h-7 bg-foreground" />
      <div className="mx-auto max-w-[1120px] px-5 py-8 lg:px-10">
        <div role="status" className="rounded-[calc(var(--radius)+4px)] border bg-card p-5">
          <p className="font-bold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          {action}
        </div>
      </div>
    </>
  );
}
