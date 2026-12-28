'use client';

/* eslint-disable @next/next/no-img-element -- el banner y el logo del club ya vienen achicados en WebP desde su almacenamiento */
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { AccountMenu } from '@/components/account/account-menu';
import { Logo } from '@/components/landing/logo';
import type { PublicClub } from '@/lib/types/public';
import { cn } from '@/lib/utils';
import { CLUB_COLUMN } from './club-column';
import { courtPhoto } from './court-photo';
import { GalleryTrigger } from './gallery-trigger';

function initials(name: string) {
  return name
    .replace(/^club\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Sombra para que el nombre se lea sobre cualquier foto (y arriba, para la barra de estado del celular). */
const SHADE = 'absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.72),rgb(0_0_0/0.2)_60%,rgb(0_0_0/0.35))]';

/**
 * Header del perfil: el banner del club o, si no cargó uno, la foto de la cancha del deporte elegido, con el club
 * abajo sobre una sombra. Los deportes sin foto usan el header verde con el círculo central de la cancha (detalle de
 * marca del diseño Pasto). Si el club cargó fotos del complejo, tocar el header las abre.
 */
export function ClubHero({ club, sportCode }: { club: PublicClub; sportCode?: string }) {
  // Si el banner no carga (lo borraron y la página cacheada todavía lo pide), va la foto del deporte.
  const [bannerFailed, setBannerFailed] = useState(false);
  const banner = bannerFailed ? null : club.bannerUrl;
  const photo = banner ? null : courtPhoto(sportCode);
  const gallery = <GalleryTrigger photos={club.photos} clubName={club.name} />;
  // Lugar para la pastilla de las fotos, abajo a la derecha: la dirección no pasa por debajo.
  const info = <ClubInfo club={club} className={cn(club.photos.length > 0 && 'pr-14')} />;

  if (!banner && !photo) {
    return (
      <header className="relative overflow-hidden bg-primary px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-6 text-primary-foreground">
        <span aria-hidden className="absolute -top-10 -right-16 size-64 rounded-full border-2 border-white/20" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-white/25" />
        {gallery}
        <TopBar />
        <div className="mt-4">{info}</div>
      </header>
    );
  }
  return (
    <header className="relative flex min-h-60 flex-col justify-between gap-4 overflow-hidden bg-foreground px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-5 text-white lg:min-h-72">
      {banner ? (
        <img
          src={banner}
          // Si falló antes de que React tomara la página, onError ya pasó: se mira al montar.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setBannerFailed(true);
          }}
          onError={() => setBannerFailed(true)}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        photo && (
          <Image
            src={photo.src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        )
      )}
      <span aria-hidden className={SHADE} />
      {gallery}
      <TopBar />
      {info}
    </header>
  );
}

/** Encima del botón de la galería: solo el logo y los accesos toman los toques, el resto abre las fotos. */
function TopBar() {
  return (
    <div
      className={cn('pointer-events-none relative z-[3] flex items-center justify-end lg:justify-between', CLUB_COLUMN)}
    >
      <Link
        href="/"
        aria-label="Pelota Ya, ir al inicio"
        className="pointer-events-auto hidden h-11 items-center rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-white/60 lg:flex"
      >
        <Logo />
      </Link>
      <div className="pointer-events-auto">
        <AccountMenu />
      </div>
    </div>
  );
}

function ClubInfo({ club, className }: { club: PublicClub; className?: string }) {
  return (
    // Encima del botón de la galería pero sin tomar los toques: tocar el nombre también abre las fotos.
    <div className={cn('pointer-events-none relative z-[2] flex items-center gap-3', CLUB_COLUMN, className)}>
      <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white font-[family-name:var(--font-display)] text-2xl font-extrabold text-primary lg:size-16">
        {club.logoUrl ? (
          <img src={club.logoUrl} alt={`Logo de ${club.name}`} className="size-full object-contain p-1" />
        ) : (
          initials(club.name)
        )}
      </div>
      <div className="min-w-0">
        <h1 className="text-[32px] leading-none font-bold break-words lg:text-[44px]">{club.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm opacity-90">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {club.address} · {club.city}
        </p>
      </div>
    </div>
  );
}
