'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Field } from '@/components/account/field';
import { BottomBar, Button } from '@/components/ui-pasto';
import { usePlayer } from '@/hooks/use-player';
import { ApiError } from '@/lib/api-client';
import { inputRule, isArPhone, PERSON_NAME, PERSON_NAME_MESSAGE, PHONE_MESSAGE } from '@/lib/input-rules';
import { loginHref } from '@/lib/return-path';
import { playerService } from '@/lib/services/player.service';
import type { PlayerAccount } from '@/lib/types/player';

type Errors = Partial<Record<'name' | 'phone', string>>;

/** Corregir nombre y celular, con las mismas validaciones que al reservar. */
export function AccountForm({ player, onSaved }: { player: PlayerAccount; onSaved: () => void }) {
  const { setSession } = usePlayer();
  const [values, setValues] = useState({ name: player.name, phone: player.phone?.replace(/^\+549/, '') ?? '' });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const { elements } = e.currentTarget;
    const showErrors = (found: Errors) => {
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) (elements.namedItem(first) as HTMLInputElement).focus();
      return !!first;
    };
    const body = { name: values.name.trim(), phone: values.phone.trim() };
    const found: Errors = {};
    if (body.name.length < 2) found.name = 'Ingresá tu nombre (al menos 2 letras).';
    else if (!PERSON_NAME.test(body.name)) found.name = PERSON_NAME_MESSAGE;
    if (!body.phone) found.phone = 'Ingresá tu celular.';
    else if (!isArPhone(body.phone)) found.phone = PHONE_MESSAGE;
    setError(null);
    if (showErrors(found)) return;
    setSending(true);
    try {
      await setSession(await playerService.update(body));
      toast.success('Guardamos tus datos.');
      onSaved();
    } catch (err) {
      // La sesión venció o se cerró en otra pestaña: hay que volver a entrar.
      if (err instanceof ApiError && err.status === 401) return window.location.assign(loginHref('/cuenta'));
      if (err instanceof ApiError && err.code === 'BAD_PHONE') showErrors({ phone: err.message });
      else setError(err instanceof Error ? err.message : 'Algo salió mal. Probá de nuevo.');
      setSending(false);
    }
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
    <form onSubmit={submit} className="mt-3 flex flex-col gap-4 pb-28 lg:pb-0" noValidate>
      <Field label="Nombre y apellido" autoComplete="name" {...inputRule('nombre', 60)} {...field('name')} />
      <Field
        label="Celular"
        type="tel"
        autoComplete="tel-national"
        help="El club te escribe acá si pasa algo con tu turno."
        {...inputRule('telefono', 20)}
        {...field('phone')}
      />
      <Field
        label="Email"
        name="email"
        value={player.email}
        disabled
        help="No se puede cambiar: es con lo que entrás."
      />
      <p className="rounded-xl bg-secondary p-3.5 text-sm text-secondary-foreground">
        Los turnos que ya reservaste quedan con los datos de antes.
      </p>
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      <BottomBar className="lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <Button type="submit" disabled={sending} className="mx-auto max-w-[400px] lg:max-w-none">
          {sending ? 'Guardando…' : 'Guardar'}
        </Button>
      </BottomBar>
    </form>
  );
}
