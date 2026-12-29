'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Field } from '@/components/account/field';
import { GOOGLE_CLIENT_ID, GoogleButton } from '@/components/account/google-button';
import { LegalConsent } from '@/components/legal/legal-page';
import { Button, Skeleton } from '@/components/ui-pasto';
import { usePlayer } from '@/hooks/use-player';
import { inputRule, PERSON_NAME, PERSON_NAME_MESSAGE } from '@/lib/input-rules';
import { loadPlayer } from '@/lib/remember-player';
import { returnPath } from '@/lib/return-path';
import { playerService } from '@/lib/services/player.service';
import type { PlayerSession } from '@/lib/types/player';

type Errors = Partial<Record<'name' | 'email' | 'password', string>>;

export function LoginForm() {
  const router = useRouter();
  const back = returnPath(useSearchParams().get('volver'));
  // Viene de reservar: lo recordado en este navegador es de la persona que está creando la cuenta.
  const isFromBooking = !!back && /^\/[^/]+\/reserva\//.test(back);
  const booked = isFromBooking ? loadPlayer() : null;
  const { player, isLoading, setSession } = usePlayer();
  // Quien toca "Entrar" ya tiene cuenta; quien viene de reservar la está creando.
  const [isNew, setIsNew] = useState(isFromBooking);
  // Con la sesión abierta no hay nada que hacer acá, recién entró o ya venía así.
  useEffect(() => {
    if (player) router.replace(back ?? '/mis-turnos');
  }, [player, back, router]);
  const [values, setValues] = useState(() => ({
    name: booked?.name ?? '',
    email: '',
    password: '',
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(call: () => Promise<PlayerSession>, knownPhone?: string) {
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      let session = await call();
      if (booked && session.player && !session.player.phone) {
        // Si falla, la cuenta ya está: el celular queda recordado acá y se guarda con la próxima reserva.
        const body = { name: session.player.name || booked.name, phone: booked.phone };
        session = await playerService.update(body).catch(() => session);
      }
      await setSession(session, knownPhone ?? booked?.phone);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal. Probá de nuevo.');
    }
    setSending(false);
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = values.name.trim();
    const email = values.email.trim();
    const { password } = values;
    const found: Errors = {};
    if (isNew && name.length < 2) found.name = 'Ingresá tu nombre (al menos 2 letras).';
    else if (isNew && !PERSON_NAME.test(name)) found.name = PERSON_NAME_MESSAGE;
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = 'Revisá el email: por ejemplo, nombre@gmail.com.';
    if (!password) found.password = 'Ingresá tu contraseña.';
    else if (isNew && password.length < 8) found.password = 'Usá al menos 8 caracteres.';
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return (e.currentTarget.elements.namedItem(first) as HTMLInputElement).focus();
    if (isNew) {
      // Conserva el celular recordado solo si es de la misma persona: el teléfono puede ser prestado.
      const saved = loadPlayer();
      const isSame = saved?.name.trim().toLowerCase() === name.toLowerCase();
      void run(() => playerService.register({ name, email, password }), isSame ? saved?.phone : undefined);
    } else void run(() => playerService.login({ email, password }));
  }

  const field = (name: keyof Errors) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  return (
    <main className="mx-auto min-h-dvh max-w-[440px] px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
      <header className="flex items-center gap-3 pb-4">
        <Link
          href={back ?? '/'}
          replace={!!back}
          aria-label="Volver"
          className="grid size-11 place-items-center rounded-xl border bg-card"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="text-[26px] font-bold">{isNew ? 'Creá tu cuenta' : 'Entrá a tu cuenta'}</h1>
      </header>

      {isLoading || player ? (
        <div role="status" aria-label="Cargando tu cuenta" className="flex flex-col gap-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-[52px]" />
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {(booked || isNew) && (
            <p className="text-muted-foreground">
              {booked ? (
                <>
                  Si la cuenta no tiene celular, le guardamos el de este turno: <b>{booked.phone}</b>.
                </>
              ) : (
                'Guardamos tu nombre y tu celular para que reserves más rápido.'
              )}
            </p>
          )}
          {GOOGLE_CLIENT_ID && (
            <>
              <GoogleButton onCredential={(credential) => run(() => playerService.google(credential))} />
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="h-px flex-1 bg-border" />o con tu email
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            {isNew && (
              <Field label="Nombre y apellido" autoComplete="name" {...inputRule('nombre', 60)} {...field('name')} />
            )}
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              maxLength={254}
              {...field('email')}
            />
            <Field
              label="Contraseña"
              type="password"
              autoComplete={isNew ? 'new-password' : 'current-password'}
              maxLength={72}
              help={isNew ? 'Al menos 8 caracteres.' : undefined}
              {...field('password')}
            />
            {error && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={sending}>
              {sending ? 'Un segundo…' : isNew ? 'Crear cuenta' : 'Entrar'}
            </Button>
          </form>
          {!isNew && GOOGLE_CLIENT_ID && (
            <p className="text-sm text-muted-foreground">
              ¿Te olvidaste la contraseña? Si tu email es de Google, entrá con el botón de arriba.
            </p>
          )}
          <button
            type="button"
            className="min-h-11 self-center font-semibold text-primary underline underline-offset-2"
            onClick={() => {
              setIsNew(!isNew);
              setErrors({});
              setError(null);
            }}
          >
            {isNew ? '¿Ya tenés cuenta? Entrá' : '¿Primera vez? Creá tu cuenta'}
          </button>
          <LegalConsent action="Al crear tu cuenta o entrar" />
          {!isFromBooking && (
            <p className="rounded-xl bg-secondary p-3.5 text-sm text-secondary-foreground">
              La cuenta es opcional. También podés reservar solo con tu nombre y tu celular.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
