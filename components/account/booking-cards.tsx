import { CalendarPlus, ChevronDown, MessageCircle, Navigation } from 'lucide-react';
import Link from 'next/link';
import { CancelSection } from '@/components/booking/cancel-section';
import { buttonVariants, Card, press } from '@/components/ui-pasto';
import { downloadIcs, mapsHref, shareHref } from '@/lib/booking-links';
import { bookingScreen } from '@/lib/booking-status';
import { capitalize, courtLabel, formatDayShort, formatPrice, formatTime, localDate, relativeDay } from '@/lib/format';
import type { PlayerBooking } from '@/lib/types/player';
import { cn } from '@/lib/utils';

interface Props {
  b: PlayerBooking;
  onCancel: () => Promise<void>;
}

/** "Martes 1/12 · 21:00". Espacio duro antes de la hora: si no entra, el punto baja con ella. */
const when = (b: PlayerBooking) =>
  `${capitalize(formatDayShort(localDate(b.startsAt, b.club.timezone)))} ·\u00a0${formatTime(b.startsAt, b.club.timezone)}`;

const detail = (b: PlayerBooking) =>
  [
    courtLabel(b),
    `hasta las ${formatTime(b.endsAt, b.club.timezone)}`,
    b.price !== null && `${formatPrice(b.price)} en el club`,
  ]
    .filter(Boolean)
    .join(' · ');

const badge = 'rounded-full px-3 py-1 text-sm font-bold whitespace-nowrap';

const Unconfirmed = ({ b }: { b: PlayerBooking }) =>
  b.status === 'pending_approval' && <span className={cn(badge, 'bg-warning/15 text-foreground')}>Sin confirmar</span>;

const action = cn(
  'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border bg-card px-1 text-center text-sm leading-tight font-semibold hover:bg-muted [&_svg]:size-5 [&_svg]:text-primary',
  press,
);

/** Lo que se puede hacer con un turno por jugar: compartirlo, agendarlo, ir y cancelarlo. */
function Actions({ b, onCancel }: Props) {
  return (
    <>
      {b.status === 'pending_approval' ? (
        <p className="mt-3 text-sm">El club todavía tiene que confirmarlo.</p>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <a href={shareHref(b)} target="_blank" rel="noreferrer" className={action}>
            <MessageCircle aria-hidden /> Compartir
          </a>
          <button type="button" onClick={() => downloadIcs(b)} className={action}>
            <CalendarPlus aria-hidden /> Agendar
          </button>
          <a href={mapsHref(b)} target="_blank" rel="noreferrer" className={action}>
            <Navigation aria-hidden /> Cómo llegar
          </a>
        </div>
      )}
      <div className="mt-4 border-t border-dashed pt-3">
        <CancelSection b={b} tone="row" onCancel={onCancel} />
      </div>
    </>
  );
}

const ClubLink = ({ b }: { b: PlayerBooking }) => (
  <Link href={`/${b.club.slug}`} className="inline-flex min-h-11 items-center text-lg font-bold hover:underline">
    {b.club.name}
  </Link>
);

/** El próximo turno, en grande. */
export function FeaturedBooking({ b, onCancel }: Props) {
  return (
    <Card className="border-2 border-primary p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn(badge, 'bg-secondary text-secondary-foreground')}>
          {relativeDay(b.startsAt, b.club.timezone)}
        </span>
        <Unconfirmed b={b} />
        {b.code && <span className="ml-auto text-sm text-muted-foreground">Código {b.code}</span>}
      </div>
      <h3 className="mt-3 text-[34px] leading-none font-bold">{when(b)}</h3>
      <ClubLink b={b} />
      <p className="-mt-1.5 text-sm text-muted-foreground">{detail(b)}</p>
      <Actions b={b} onCancel={onCancel} />
    </Card>
  );
}

/** Los demás turnos por jugar: un renglón que se abre al tocarlo. */
export function BookingRow({ b, onCancel }: Props) {
  return (
    <Card>
      <details className="group">
        <summary
          className={cn(
            'flex min-h-16 cursor-pointer list-none items-center gap-2 rounded-[inherit] px-4 py-2 [&::-webkit-details-marker]:hidden',
            press,
          )}
        >
          {/* En un celular angosto "Sin confirmar" baja, para no apretar el texto. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            <RowText title={when(b)} detail={`${b.club.name} · ${courtLabel(b)}`} />
            <Unconfirmed b={b} />
          </span>
          <ChevronDown
            className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="px-4 pb-4">
          <ClubLink b={b} />
          <p className="-mt-1.5 text-sm text-muted-foreground">
            {[detail(b), b.code && `Código ${b.code}`].filter(Boolean).join(' · ')}
          </p>
          <Actions b={b} onCancel={onCancel} />
        </div>
      </details>
    </Card>
  );
}

const STATUS = {
  confirmed: null,
  pending: null,
  cancelled: 'Lo cancelaste',
  'club-cancelled': 'Lo canceló el club',
  expired: 'El club no llegó a confirmarlo',
} as const;

/** Un turno anterior o cancelado, con el atajo para reservar lo mismo de nuevo. */
export function PastBooking({ b }: { b: PlayerBooking }) {
  const status = b.status === 'no_show' ? 'El club marcó que no fuiste' : STATUS[bookingScreen(b)];
  return (
    <Card className="flex min-h-16 items-center gap-3 py-2 pr-2.5 pl-4">
      <RowText title={when(b)} detail={`${b.club.name} · ${status ?? courtLabel(b)}`} />
      <Link
        href={`/${b.club.slug}?deporte=${b.court.sportCode}`}
        className={cn(buttonVariants({ variant: 'ghost', size: 'md' }), 'shrink-0')}
      >
        Repetir
        <span className="sr-only">
          {' '}
          el turno de {b.court.sportName} en {b.club.name}
        </span>
      </Link>
    </Card>
  );
}

function RowText({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="min-w-0 grow basis-36">
      <h3 className="font-[family-name:inherit] text-base leading-snug font-bold">{title}</h3>
      <p className="text-sm break-words text-muted-foreground">{detail}</p>
    </div>
  );
}
