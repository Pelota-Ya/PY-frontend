'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { GOOGLE_CLIENT_ID, GoogleButton } from '@/components/account/google-button';
import { Button, ButtonLink, Skeleton } from '@/components/ui-pasto';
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
  const { player, isLoading, setSession, logout } = usePlayer();
  const [isNew, setIsNew] = useState(true);
  const [values, setValues] = useState(() => ({
    name: booked?.name ?? '',
    email: '',
    password: '',
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(call: () => Promise<PlayerSession | void>, knownPhone?: string) {
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      let session = await call();
      if (session) {
        if (booked && session.player && !session.player.phone) {
          // Si falla, la cuenta ya está: el celular queda recordado acá y se guarda con la próxima reserva.
          const body = { name: session.player.name || booked.name, phone: booked.phone };
          session = await playerService.update(body).catch(() => session as PlayerSession);
        }
        await setSession(session, knownPhone ?? booked?.phone);
        if (back) router.replace(back);
      }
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

  const alert = error && (
    <p role="alert" className="text-sm font-semibold text-destructive">
      {error}
    </p>
  );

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
        <h1 className="text-[26px] font-bold">
          {player || isLoading ? 'Tu cuenta' : isNew ? 'Creá tu cuenta' : 'Entrá a tu cuenta'}
        </h1>
      </header>

      {isLoading ? (
        <div role="status" aria-label="Cargando tu cuenta" className="flex flex-col gap-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-[52px]" />
        </div>
      ) : player ? (
        <div className="flex flex-col gap-4">
          <p className="break-words">
            Entraste como <b>{player.name || player.email}</b>. Tus datos se completan solos al reservar.
          </p>
          <ButtonLink href={back ?? '/'} replace={!!back}>
            {isFromBooking
              ? 'Ver mi turno'
              : back === '/mis-turnos'
                ? 'Ver mis turnos'
                : back
                  ? 'Seguir con el turno'
                  : 'Buscar un club'}
          </ButtonLink>
          {!back && (
            <ButtonLink variant="ghost" href="/mis-turnos">
              Mis turnos
            </ButtonLink>
          )}
          <Button variant="ghost" disabled={sending} onClick={() => run(logout)}>
            Cerrar sesión
          </Button>
          {alert}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <p className="text-muted-foreground">
            {booked ? (
              <>
                Si la cuenta no tiene celular, le guardamos el de este turno: <b>{booked.phone}</b>.
              </>
            ) : (
              'Guardamos tu nombre y tu celular para que reserves más rápido.'
            )}
          </p>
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
            {alert}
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
            {isNew ? '¿Ya tenés cuenta? Entrá' : '¿No tenés cuenta? Creala'}
          </button>
        </div>
      )}
    </main>
  );
}

type FieldProps = React.ComponentProps<'input'> & { name: string; label: string; error?: string; help?: string };

function Field({ label, error, help, name, ...input }: FieldProps) {
  const describedBy = [error && `${name}-error`, help && `${name}-help`].filter(Boolean).join(' ');
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <input
        {...input}
        name={name}
        required
        aria-invalid={!!error}
        aria-describedby={describedBy || undefined}
        className="h-[52px] rounded-[var(--radius)] border-[1.5px] bg-card px-3.5 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-destructive"
      />
      {error && (
        <span id={`${name}-error`} className="text-[13px] font-semibold text-destructive">
          {error}
        </span>
      )}
      {help && (
        <span id={`${name}-help`} className="text-[13px] text-muted-foreground">
          {help}
        </span>
      )}
    </label>
  );
}
