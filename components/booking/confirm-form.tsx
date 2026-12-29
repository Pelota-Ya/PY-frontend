'use client';

import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { inputRule, isArPhone, PERSON_NAME, PERSON_NAME_MESSAGE, PHONE_MESSAGE } from '@/lib/input-rules';
import { AccountInvite } from '@/components/account/account-invite';
import { AccountMenu } from '@/components/account/account-menu';
import { AccountData } from '@/components/booking/account-data';
import { BOOKING_COLUMN } from '@/components/booking/booking-column';
import { ConfirmSkeleton } from '@/components/booking/booking-skeletons';
import { ConfirmError } from '@/components/booking/confirm-error';
import { ConfirmSummary } from '@/components/booking/confirm-summary';
import { DayOutOfWindow } from '@/components/booking/day-out-of-window';
import { RecurringOption } from '@/components/booking/recurring-option';
import { ClubSuspended, suspendedFrom } from '@/components/club/club-suspended';
import { LegalConsent } from '@/components/legal/legal-page';
import { TrackView } from '@/components/track-view';
import { Button, ButtonLink } from '@/components/ui-pasto';
import { useBookingParams } from '@/hooks/use-booking-params';
import { useBookingPlayer } from '@/hooks/use-booking-player';
import { JUST_BOOKED_KEY } from '@/hooks/use-player';
import { useAvailability, useClub } from '@/hooks/use-public-data';
import { useTurnstile } from '@/hooks/use-turnstile';
import { ApiError } from '@/lib/api-client';
import { formatDayShort, formatPrice, formatTime, groupByTime, localDate } from '@/lib/format';
import { dayOfSlot } from '@/lib/booking-query';
import { bookingsService } from '@/lib/services/public.service';
import { reasonOf, track, wantedSlot } from '@/lib/track';
import { cn } from '@/lib/utils';

export function ConfirmForm({ slug }: { slug: string }) {
  const router = useRouter();
  const p = useBookingParams();
  const club = useClub(slug);
  // El día sale de la hora elegida (en la zona del club): no depende de que la URL traiga "fecha".
  const date = p.time && club.data ? dayOfSlot(p.time, club.data.timezone) : null;
  const day = useAvailability(slug, date, p.sport);
  const [touched, setTouched] = useState({ name: false, phone: false });
  // La API tiene la última palabra sobre el celular (libphonenumber): su rechazo se muestra en el campo.
  const [phoneApiError, setPhoneApiError] = useState<string | null>(null);
  const [wantsRecurring, setWantsRecurring] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const captcha = useTurnstile();
  // Con el tope de reservas web, confirmar de nuevo da el mismo error: el botón vuelve si cambia el número.
  const limited = error?.code === 'TOO_MANY_BOOKINGS';
  const clearLimit = () => setError((e) => (e?.code === 'TOO_MANY_BOOKINGS' ? null : e));
  // Tocó «Confirmar turno» antes de que terminara la verificación: se manda sola apenas llega el token.
  const [waiting, setWaiting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Ese envío solo no es otro toque de la persona: no se mide dos veces.
  const autoSubmit = useRef(false);
  useEffect(() => {
    if (!waiting || !captcha.token) return;
    setWaiting(false);
    autoSubmit.current = true;
    formRef.current?.requestSubmit();
  }, [waiting, captcha.token]);
  useEffect(() => {
    if (captcha.status !== 'error') return;
    setWaiting(false);
    track(slug, 'confirm_error', 'captcha');
  }, [captcha.status, slug]);

  const person = useBookingPlayer(waiting || sending);
  const { name, phone, player } = person;
  // Al salir, el botón tocado desaparece: el foco pasa al primer campo, vacío y sin marcarlo como error.
  const [cleared, setCleared] = useState(false);
  function clearPlayer() {
    person.clear();
    clearLimit();
    setTouched({ name: false, phone: false });
    setCleared(true);
  }
  useEffect(() => {
    if (!cleared || player) return;
    setCleared(false);
    document.getElementById('name')?.focus();
  }, [cleared, player]);

  const backHref = `/${slug}?${p.query}`;
  if (club.isLoading || day.isLoading || person.isLoading) return <ConfirmSkeleton />;
  // Un error de red NO es "alguien lo reservó": se muestra tal cual, con reintentar.
  const loadError = club.error ?? (day.data ? null : day.error);
  // Suspendido al abrir la pantalla o justo al confirmar: mismo aviso, con el WhatsApp para reservar igual.
  const suspended = suspendedFrom(club.error) ?? suspendedFrom(error);
  if (suspended) return <ClubSuspended {...suspended} withTitle />;
  if (p.time && loadError instanceof ApiError && loadError.code === 'OUT_OF_WINDOW')
    return <DayOutOfWindow slug={slug} sport={p.sport} time={p.time} message={loadError.message} />;
  if (loadError) {
    return (
      <main role="alert" className="py-5">
        <div className={cn('flex flex-col gap-4 px-5', BOOKING_COLUMN)}>
          <h1 className="text-2xl font-bold">No pudimos cargar el turno</h1>
          <p className="text-muted-foreground">{loadError.message}</p>
          <Button
            onClick={() => {
              void club.refetch();
              void day.refetch();
            }}
          >
            Reintentar
          </Button>
        </div>
      </main>
    );
  }
  const c = club.data;
  const option = day.data ? groupByTime(day.data).find((o) => o.startsAt === p.time) : undefined;
  // Si el club asigna la cancha, que se haya ocupado la del link no importa: sirve cualquier libre a esa hora.
  const court =
    option?.free.find((f) => f.courtId === p.court) ?? (c?.playersChooseCourt ? undefined : option?.free[0]);
  const sportName = c?.sports.find((s) => s.code === p.sport)?.name ?? '';
  if (!c || !date || !p.time || !court) {
    return (
      <main className="py-5">
        <div className={cn('flex flex-col gap-4 px-5', BOOKING_COLUMN)}>
          {/* Si se ocupó al confirmar, el motivo ya se anotó en el envío. Sin hora en el link no se ocupó nada. */}
          {p.time && !sending && error?.code !== 'SLOT_TAKEN' && (
            <TrackView
              slug={slug}
              name="confirm_error"
              detail="slot_taken"
              wanted={club.data ? wantedSlot(p.time, club.data.timezone) : undefined}
            />
          )}
          <h1 className="text-2xl font-bold">Ese horario ya no está libre</h1>
          <p className="text-muted-foreground">Alguien lo reservó recién. Elegí otro, te mostramos los que quedan.</p>
          <ButtonLink
            href={`/${slug}?deporte=${p.sport ?? ''}&fecha=${date ?? ''}`}
            onClick={() => track(slug, 'went_back')}
          >
            Ver horarios libres
          </ButtonLink>
        </div>
      </main>
    );
  }

  const nameError =
    name.trim().length < 2
      ? 'Ingresá tu nombre (al menos 2 letras).'
      : PERSON_NAME.test(name.trim())
        ? null
        : PERSON_NAME_MESSAGE;
  const phoneError = !phone.trim() ? 'Ingresá tu celular.' : isArPhone(phone) ? phoneApiError : PHONE_MESSAGE;
  // Con la cuenta completa se reserva con sus datos, sin formulario. Si la API rechaza alguno, vuelven los campos.
  const fromAccount = person.matchesAccount && !nameError && !phoneError;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const auto = autoSubmit.current;
    autoSubmit.current = false;
    if (sending || !court || !p.time) return;
    if (!auto) track(slug, 'confirm_tapped');
    if (nameError || phoneError) {
      if (nameError) track(slug, 'confirm_error', 'bad_name');
      if (phoneError) track(slug, 'confirm_error', 'bad_phone');
      setTouched({ name: true, phone: true });
      document.getElementById(nameError ? 'name' : 'phone')?.focus();
      return;
    }
    if (!captcha.token) {
      if (captcha.status !== 'error') setWaiting(true);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const b = await bookingsService.create(slug, {
        courtId: court.courtId,
        startsAt: p.time,
        name,
        phone,
        turnstileToken: captcha.token,
        wantsRecurring,
      });
      track(slug, 'booked');
      person.remember();
      // replace: "atrás" vuelve a la grilla, no a un formulario de un horario que ya es suyo.
      sessionStorage.setItem(JUST_BOOKED_KEY, b.manageToken);
      router.replace(`/${slug}/reserva/${b.manageToken}?nueva=1`);
    } catch (err) {
      let reason = reasonOf(err);
      if (err instanceof ApiError && err.code === 'BAD_PHONE') {
        setPhoneApiError(err.message);
        setTouched((t) => ({ ...t, phone: true }));
        document.getElementById('phone')?.focus();
      } else setError(err instanceof ApiError ? err : new ApiError(0, 'UNKNOWN', 'Algo salió mal. Probá de nuevo.'));
      if (err instanceof ApiError && err.code === 'SLOT_TAKEN') {
        const fresh = await day.refetch();
        // El club asigna la cancha: si queda otra libre, el horario no se perdió. Puede costar distinto: se avisa.
        const left =
          !c?.playersChooseCourt && fresh.data
            ? groupByTime(fresh.data, false).find((o) => o.startsAt === p.time)?.free[0]
            : undefined;
        if (left) {
          reason = 'court_changed';
          setError(
            new ApiError(
              409,
              'COURT_CHANGED',
              `Se ocupó la cancha que te tocaba, pero queda otra a ${formatPrice(left.price)}. Tocá «Confirmar turno» para reservarla.`,
            ),
          );
        }
      }
      // Un club suspendido no registra visitas: la API no tomaría el evento.
      if (!suspendedFrom(err))
        track(slug, 'confirm_error', reason, reason === 'slot_taken' && c ? wantedSlot(p.time, c.timezone) : undefined);
      captcha.reset(); // el token ya se usó: cada intento necesita uno nuevo
      setSending(false);
    }
  }

  const limit = new Date(new Date(p.time).getTime() - c.cancellationHours * 3600_000);

  return (
    <main className="min-h-dvh pt-[max(1rem,env(safe-area-inset-top))] pb-10">
      <div className={cn('px-5', BOOKING_COLUMN)}>
        <TrackView slug={slug} name="confirm_view" />
        <header className="flex items-center gap-3 pb-4">
          <Link
            href={backHref}
            onClick={() => track(slug, 'went_back')}
            aria-label="Volver a los horarios"
            className="grid size-11 place-items-center rounded-xl border bg-card"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <h1 className="min-w-0 flex-1 text-[26px] leading-tight font-bold">Confirmá tu turno</h1>
          <AccountMenu onLight onLogout={clearPlayer} disabled={waiting || sending} />
        </header>

        <ConfirmSummary club={c} startsAt={p.time} sportName={sportName} court={court} />

        <AccountInvite />

        <form ref={formRef} onSubmit={submit} className="mt-3 flex flex-col gap-4" noValidate>
          {fromAccount && player ? (
            <AccountData player={player} onEdit={person.edit} />
          ) : (
            <>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Nombre y apellido</span>
                <input
                  id="name"
                  name="name"
                  required
                  {...inputRule('nombre', 60)}
                  autoComplete="name"
                  autoFocus={person.editing}
                  value={name}
                  onChange={(e) => person.changeName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  aria-invalid={touched.name && !!nameError}
                  aria-describedby={touched.name && nameError ? 'name-error' : undefined}
                  className="h-[52px] rounded-[var(--radius)] border-[1.5px] bg-card px-3.5 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-destructive"
                />
                {touched.name && nameError && (
                  <span id="name-error" className="text-[13px] font-semibold text-destructive">
                    {nameError}
                  </span>
                )}
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Tu celular</span>
                <input
                  id="phone"
                  name="phone"
                  required
                  {...inputRule('telefono', 20)}
                  autoComplete="tel"
                  // Si la API rechazó el celular de la cuenta, el campo recién aparece ahora.
                  autoFocus={!!phoneApiError}
                  placeholder="11 2345-6789"
                  aria-describedby={touched.phone && phoneError ? 'phone-error phone-help' : 'phone-help'}
                  aria-invalid={touched.phone && !!phoneError}
                  value={phone}
                  onChange={(e) => {
                    person.changePhone(e.target.value);
                    setPhoneApiError(null);
                    clearLimit();
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  className="h-[52px] rounded-[var(--radius)] border-[1.5px] bg-card px-3.5 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-destructive"
                />
                {touched.phone && phoneError && (
                  <span id="phone-error" className="text-[13px] font-semibold text-destructive">
                    {phoneError}
                  </span>
                )}
                <span id="phone-help" className="text-[13px] text-muted-foreground">
                  Es para que el club pueda avisarte si pasa algo con el turno.
                </span>
              </label>
            </>
          )}
          {person.remembered && !player && (
            <button
              type="button"
              className="self-start text-[13px] font-semibold text-primary underline"
              onClick={clearPlayer}
            >
              No soy {name.split(' ')[0] || 'yo'}
            </button>
          )}

          <RecurringOption checked={wantsRecurring} onChange={setWantsRecurring} time={p.time} timezone={c.timezone} />

          <p className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden />
            Podés cancelar sin cargo hasta el {formatDayShort(localDate(limit.toISOString(), c.timezone))} a las{' '}
            {formatTime(limit.toISOString(), c.timezone)}.
          </p>

          {error && (
            <ConfirmError
              error={error}
              clubPhone={c.phone}
              slug={slug}
              whatsappText={`Hola, quiero reservar ${sportName} el ${formatDayShort(localDate(p.time, c.timezone))} a las ${formatTime(p.time, c.timezone)} y la web no me deja con mi número (${phone}).`}
              backToGrid={`/${slug}?deporte=${p.sport ?? ''}&fecha=${date}`}
            />
          )}

          {/* Captcha invisible: solo aparece si Cloudflare necesita que el jugador confirme que es una persona. */}
          <div ref={captcha.containerRef} className="empty:hidden" />
          {captcha.status === 'error' && (
            <div role="alert" className="text-sm text-destructive">
              <p>No pudimos cargar la verificación de seguridad. Revisá tu conexión y probá de nuevo.</p>
              {captcha.available && (
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center font-bold underline"
                  onClick={captcha.retry}
                >
                  Reintentar
                </button>
              )}
            </div>
          )}

          {!limited && <LegalConsent action="Al confirmar" />}
          {!limited && (
            <Button type="submit" disabled={sending || waiting || captcha.status === 'error'}>
              {sending
                ? 'Reservando…'
                : waiting
                  ? 'Verificando…'
                  : captcha.status === 'error'
                    ? 'Verificación no disponible'
                    : 'Confirmar turno'}
            </Button>
          )}
        </form>
      </div>
    </main>
  );
}
