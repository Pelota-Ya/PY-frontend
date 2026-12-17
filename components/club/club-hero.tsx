import { MapPin } from 'lucide-react';
import Image from 'next/image';
import type { PublicClub } from '@/lib/types/public';
import { cn } from '@/lib/utils';
import { CLUB_COLUMN } from './club-column';
import { courtPhoto } from './court-photo';

function initials(name: string) {
  return name
    .replace(/^club\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Header del perfil: la foto de la cancha del deporte elegido, con el club abajo sobre una sombra. Los deportes sin
 * foto usan el header verde con el círculo central de la cancha (detalle de marca del diseño Pasto).
 */
export function ClubHero({ club, sportCode }: { club: PublicClub; sportCode?: string }) {
  const photo = courtPhoto(sportCode);
  if (!photo) {
    return (
      <header className="relative overflow-hidden bg-primary px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 text-primary-foreground">
        <span aria-hidden className="absolute -top-10 -right-16 size-64 rounded-full border-2 border-white/20" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-white/25" />
        <ClubInfo club={club} className="mt-8" />
      </header>
    );
  }
  return (
    <header className="relative flex min-h-60 flex-col justify-end overflow-hidden bg-foreground px-5 lg:min-h-72 pt-[max(1.5rem,env(safe-area-inset-top))] pb-5 text-white">
      <Image
        src={photo.src}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: photo.position }}
      />
      {/* Sombra para que el nombre se lea sobre cualquier foto (y arriba, para la barra de estado del celular). */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.72),rgb(0_0_0/0.2)_60%,rgb(0_0_0/0.35))]"
      />
      <ClubInfo club={club} />
    </header>
  );
}

function ClubInfo({ club, className }: { club: PublicClub; className?: string }) {
  return (
    <div className={cn('relative flex items-center gap-3', CLUB_COLUMN, className)}>
      <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white font-[family-name:var(--font-display)] text-2xl font-extrabold text-primary lg:size-16">
        {initials(club.name)}
      </div>
      <div className="min-w-0">
        <h1 className="text-[32px] leading-none font-bold lg:text-[44px]">{club.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm opacity-90">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {club.address} · {club.city}
        </p>
      </div>
    </div>
  );
}
