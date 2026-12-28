import { Card } from '@/components/ui-pasto';
import { capitalize, formatDayShort, formatPrice, formatTime, localDate } from '@/lib/format';
import type { PublicClub } from '@/lib/types/public';

interface Props {
  club: PublicClub;
  startsAt: string;
  sportName?: string;
  court: { courtName: string; endsAt: string; price: number };
}

/** Lo que se está por reservar. */
export function ConfirmSummary({ club, startsAt, sportName, court }: Props) {
  const tz = club.timezone;
  const day = capitalize(formatDayShort(localDate(startsAt, tz)));
  return (
    <Card className="px-4 py-1">
      <dl>
        {[
          ['Club', club.name],
          ['Cuándo', `${day} · ${formatTime(startsAt, tz)} a ${formatTime(court.endsAt, tz)}`],
          club.playersChooseCourt ? ['Cancha', court.courtName] : ['Deporte', sportName],
          ['A pagar en el club', formatPrice(court.price)],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-dashed border-border py-2.5 last:border-0">
            <dt className="shrink-0 text-muted-foreground">{k}</dt>
            <dd className="min-w-0 text-right font-bold [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
