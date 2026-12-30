import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BookingPicker } from '@/components/booking/booking-picker';
import { ClubPageSkeleton } from '@/components/club/club-page-skeleton';
import { ClubSuspended, SUSPENDED_TITLE, type Suspended, suspendedFrom } from '@/components/club/club-suspended';
import { TrackView } from '@/components/track-view';
import { ApiError } from '@/lib/api-client';
import { getClub } from '@/lib/services/get-club';
import { availabilityService } from '@/lib/services/public.service';
import type { PublicClub } from '@/lib/types/public';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ deporte?: string }> };

/** El club, o el aviso de que está suspendido (410: el link es correcto, solo no toma reservas por ahora). */
async function loadClub(slug: string): Promise<PublicClub | { suspended: Suspended }> {
  try {
    return await getClub(slug);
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

/** El link del club: el club y, en la misma pantalla, los horarios para reservar. */
export default async function ClubPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { deporte } = await searchParams;
  const club = await loadClub(slug);
  if ('suspended' in club) return <ClubSuspended {...club.suspended} />;
  const sport = club.sports.find((s) => s.code === deporte)?.code ?? club.sports[0]?.code;

  // Los horarios de hoy salen con la página (sin skeleton al abrir el link). Si fallan, los pide el navegador.
  const today = sport ? await availabilityService.day(slug, club.today, sport).catch(() => null) : null;

  return (
    <>
      <TrackView slug={slug} name="club_view" />
      {/* useSearchParams (la selección vive en la URL) necesita su Suspense. */}
      <Suspense fallback={<ClubPageSkeleton />}>
        <BookingPicker club={club} initialToday={sport && today ? { sport, data: today } : null} />
      </Suspense>
    </>
  );
}
