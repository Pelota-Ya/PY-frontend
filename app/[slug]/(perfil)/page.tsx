import { ArrowRight, Navigation, Phone, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CLUB_COLUMN } from '@/components/club/club-column';
import { ClubHero } from '@/components/club/club-hero';
import { SportLinks } from '@/components/club/sport-links';
import { TrackLink } from '@/components/track-link';
import { TrackView } from '@/components/track-view';
import { BottomBar, ButtonLink, Card, press, SectionLabel } from '@/components/ui-pasto';
import { ApiError } from '@/lib/api-client';
import { formatDuration, formatPrice, formatTime, groupByTime } from '@/lib/format';
import { availabilityService, clubsService } from '@/lib/services/public.service';
import { ClubSuspended, SUSPENDED_TITLE, type Suspended, suspendedFrom } from '@/components/club/club-suspended';
import type { PublicClub } from '@/lib/types/public';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ deporte?: string }> };

/** El club, o el aviso de que está suspendido (410: el link es correcto, solo no toma reservas por ahora). */
async function loadClub(slug: string): Promise<PublicClub | { suspended: Suspended }> {
  try {
    return await clubsService.get(slug);
  } catch (e) {
    const suspended = suspendedFrom(e);
    if (suspended) return { suspended };
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const club = await loadClub((await params).slug);
  if ('suspended' in club) return { title: SUSPENDED_TITLE, robots: { index: false } };
  const sports = club.sports.map((s) => s.name).join(', ');
  return {
    title: `${club.name} · Reservá tu cancha`,
    description: `Reservá ${sports} en ${club.name}, ${club.city}. Elegí día y horario en segundos, sin registrarte.`,
    openGraph: { type: 'website', locale: 'es_AR', siteName: 'Pelota Ya' },
    alternates: { canonical: `/${club.slug}` },
  };
}

export default async function ClubPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { deporte } = await searchParams;
  const club = await loadClub(slug);
  if ('suspended' in club) return <ClubSuspended {...club.suspended} />;
  const sport = club.sports.find((s) => s.code === deporte) ?? club.sports[0];
  const courts = club.courts.filter((c) => c.sportCode === sport?.code);

  // Si el club asigna la cancha, no se listan: el jugador no puede elegirlas. Sin canchas, va el aviso igual.
  const showCourts = club.playersChooseCourt || courts.length === 0;

  // "Hoy quedan N turnos": si falla, la página igual se muestra.
  const today = sport ? await availabilityService.day(slug, club.today, sport.code).catch(() => null) : null;
  const freeToday = today ? groupByTime(today).filter((o) => o.free.length > 0) : [];
  const bookHref = sport && courts.length > 0 ? `/${slug}/reservar?deporte=${sport.code}&fecha=${club.today}` : null;

  return (
    <main className="min-h-dvh pb-32 lg:pb-16">
      <TrackView slug={slug} name="club_view" />
      <ClubHero club={club} sportCode={sport?.code} />
      {sport && <SportLinks slug={slug} sports={club.sports} active={sport.code} />}

      <div className={`flex flex-col gap-3 px-5 ${showCourts ? '' : 'pt-5'} ${CLUB_COLUMN}`}>
        {showCourts && (
          <>
            <SectionLabel>Canchas de {sport?.name.toLowerCase() ?? 'este club'}</SectionLabel>
            {courts.length === 0 ? (
              <Card className="p-4 text-sm text-muted-foreground">
                Este club todavía no cargó sus canchas. Escribiles directo.
              </Card>
            ) : (
              <Card className="divide-y">
                {courts.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 p-3.5">
                    <div
                      className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"
                      aria-hidden
                    >
                      <CourtIcon />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{c.name}</p>
                      <p className="truncate text-[13px] text-muted-foreground">
                        {c.description ? `${c.description} · ` : ''}
                        {formatDuration(c.slotMinutes)}
                      </p>
                    </div>
                    {c.priceFrom !== null && (
                      <div className="text-right">
                        <p className="font-bold tabular-nums">{formatPrice(c.priceTo ?? c.priceFrom)}</p>
                        {c.priceTo !== c.priceFrom && (
                          <p className="text-[13px] text-muted-foreground">desde {formatPrice(c.priceFrom)}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </Card>
            )}
          </>
        )}

        {today && (
          <Card className="flex items-center gap-2.5 p-3.5 text-[13px]">
            <Zap className="size-5 shrink-0 text-primary" aria-hidden />
            {freeToday.length > 0 ? (
              <p>
                <b>
                  {freeToday.length === 1
                    ? 'Hoy queda 1 horario libre.'
                    : `Hoy quedan ${freeToday.length} horarios libres.`}
                </b>{' '}
                <span className="text-muted-foreground">
                  {freeToday.length === 1 ? 'Es a las' : 'El primero a las'}{' '}
                  {formatTime(freeToday[0].startsAt, club.timezone)}.
                </span>
              </p>
            ) : (
              <p>
                <b>Hoy no quedan turnos.</b> <span className="text-muted-foreground">Mirá los próximos días.</span>
              </p>
            )}
          </Card>
        )}

        <div className="flex flex-wrap gap-2">
          {club.phone && (
            <TrackLink
              slug={slug}
              name="call_tapped"
              href={`tel:${club.phone}`}
              className={`inline-flex h-11 items-center gap-1.5 rounded-full border-[1.5px] bg-card px-4 text-sm font-semibold ${press}`}
            >
              <Phone className="size-4" aria-hidden /> Llamar
            </TrackLink>
          )}
          <TrackLink
            slug={slug}
            name="directions_tapped"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${club.address}, ${club.city}`)}`}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex h-11 items-center gap-1.5 rounded-full border-[1.5px] bg-card px-4 text-sm font-semibold ${press}`}
          >
            <Navigation className="size-4" aria-hidden /> Cómo llegar
          </TrackLink>
        </div>
        <p className="text-[13px] text-muted-foreground">
          Podés cancelar sin cargo hasta {club.cancellationHours} h antes.
        </p>

        {/* En la compu, el botón va en la columna: la barra fija de abajo se estiraba de punta a punta. */}
        {bookHref && (
          <ButtonLink href={bookHref} className="mt-3 hidden lg:flex">
            Reservar turno <ArrowRight aria-hidden />
          </ButtonLink>
        )}
      </div>

      {bookHref && (
        <BottomBar className="lg:hidden">
          <ButtonLink href={bookHref}>
            Reservar turno <ArrowRight aria-hidden />
          </ButtonLink>
        </BottomBar>
      )}
    </main>
  );
}

function CourtIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="1" />
      <path d="M12 5v14" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}
