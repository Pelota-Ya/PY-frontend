'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { AccountMenu } from '@/components/account/account-menu';
import { Logo } from '@/components/landing/logo';
import { cn } from '@/lib/utils';

const back = 'grid size-11 shrink-0 place-items-center rounded-xl border bg-card';

interface Props {
  title: string;
  /** Flecha del celular: un link o, si la pantalla tiene un paso previo, volver a ese paso. */
  onBack?: () => void;
  /** Al lado del título, solo en el celular. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Marco de Mis turnos y Tu cuenta: flecha y título en el celular; barra con el logo y los accesos en la compu. */
export function AccountScreen({ title, onBack, aside, className, children }: Props) {
  // Al pasar a otro paso (Tus datos) el botón tocado desaparece: el foco va al título, que lo anuncia.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(title);
  useEffect(() => {
    if (shown.current !== title) heading.current?.focus();
    shown.current = title;
  }, [title]);
  return (
    <>
      <div className="hidden bg-foreground lg:block">
        <div className="mx-auto flex h-18 max-w-[1120px] items-center justify-between px-10">
          <Link href="/" aria-label="Pelota Ya, inicio" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <AccountMenu />
        </div>
      </div>
      <main
        className={cn(
          'mx-auto min-h-dvh max-w-[440px] px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-10 lg:min-h-0 lg:max-w-[480px] lg:pt-8',
          className,
        )}
      >
        <header className="flex items-center gap-3 pb-2">
          {onBack ? (
            <button type="button" onClick={onBack} aria-label="Volver" className={back}>
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          ) : (
            <Link href="/" aria-label="Volver al inicio" className={cn(back, 'lg:hidden')}>
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
          )}
          <h1 ref={heading} tabIndex={-1} className="flex-1 text-[26px] font-bold outline-none lg:text-[34px]">
            {title}
          </h1>
          {aside && <div className="lg:hidden">{aside}</div>}
        </header>
        {children}
      </main>
    </>
  );
}
