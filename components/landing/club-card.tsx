import { ChevronRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { highlight, slotHref } from '@/lib/directory';
import { dayParts, formatTime } from '@/lib/format';
import type { DirectoryClub } from '@/lib/types/public';
import { cn } from '@/lib/utils';

const FILLER = new Set(['club', 'complejo']);

/** "Club Los Aromos" → "LA"; "Pádel Norte" → "PN". */
function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const main = words.filter((w) => !FILLER.has(w.toLowerCase()));
  return (main.length ? main : words)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

const SLOT =
  'inline-flex h-11 min-w-16 items-center justify-center rounded-[10px] border-[1.5px] border-slot-free-border bg-slot-free px-3 font-[family-name:var(--font-display)] text-[17px] font-bold text-slot-free-fg tabular-nums';

/** Tarjeta de un club: el encabezado abre el club; cada horario abre la grilla con ese horario elegido. */
export function ClubCard({ club, query, sport }: { club: DirectoryClub; query: string; sport: string | null }) {
  const slots = sport ? club.slots.filter((s) => s.sportCode === sport) : club.slots;
  const sportName = (code: string) => club.sports.find((s) => s.code === code)?.name ?? '';
  const tomorrow = club.slotsDate !== club.today;
  const dark = club.slug.length % 2 === 1;

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-[calc(var(--radius)+4px)] border bg-card p-4">
      <Link href={`/${club.slug}`} className="-m-2 flex items-center gap-3 rounded-[var(--radius)] p-2">
        <span
          aria-hidden
          className={cn(
            'grid size-12 shrink-0 place-items-center rounded-[var(--radius)] font-[family-name:var(--font-display)] text-xl font-extrabold text-white',
            dark ? 'bg-foreground' : 'bg-primary',
          )}
        >
          {initials(club.name)}
        </span>
        <span className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-display)] text-[22px] leading-tight font-bold">
            {highlight(club.name, query).map((p, i) =>
              p.match ? (
                <mark key={i} className="rounded-[3px] bg-accent text-accent-foreground">
                  {p.text}
                </mark>
              ) : (
                p.text
              ),
            )}
          </h2>
          <span className="flex items-center gap-1 text-[13px] text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 truncate">
              {club.address} · {club.city}
            </span>
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </Link>

      <ul aria-label="Deportes" className="flex flex-wrap gap-1.5">
        {club.sports.map((s) => (
          <li key={s.code} className="rounded-lg bg-muted px-2 py-0.5 text-xs font-semibold">
            {s.name}
          </li>
        ))}
      </ul>

      {slots.length > 0 ? (
        <div>
          <p className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">
            {tomorrow ? 'Hoy está completo' : 'Libres hoy'}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {slots.map((s) => {
              const time = formatTime(s.startsAt, club.timezone);
              const when = tomorrow ? `${dayParts(club.slotsDate).weekday} ${time}` : time;
              return (
                <li key={s.startsAt}>
                  <Link
                    href={slotHref(club, s)}
                    aria-label={`Reservar ${sportName(s.sportCode)} ${tomorrow ? 'mañana' : 'hoy'} a las ${time} en ${club.name}`}
                    className={SLOT}
                  >
                    {when}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <Link
          href={sport ? `/${club.slug}/reservar?deporte=${sport}` : `/${club.slug}`}
          className="inline-flex min-h-11 items-center text-sm font-bold text-primary underline underline-offset-2"
        >
          {sport ? `Ver los horarios de ${sportName(sport)}` : 'Ver los próximos días'}
        </Link>
      )}
    </article>
  );
}
