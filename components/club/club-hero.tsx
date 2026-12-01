import { MapPin } from 'lucide-react';
import type { PublicClub } from '@/lib/types/public';

function initials(name: string) {
  return name
    .replace(/^club\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Header verde con el círculo central de la cancha (detalle de marca del diseño Pasto). */
export function ClubHero({ club }: { club: PublicClub }) {
  return (
    <header className="relative overflow-hidden bg-primary px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 text-primary-foreground">
      <span aria-hidden className="absolute -top-10 -right-16 size-64 rounded-full border-2 border-white/20" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-white/25" />
      <div className="relative mt-8 flex items-center gap-3">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white font-[family-name:var(--font-display)] text-2xl font-extrabold text-primary">
          {initials(club.name)}
        </div>
        <div className="min-w-0">
          <h1 className="text-[32px] leading-none font-bold">{club.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-sm opacity-85">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {club.address} · {club.city}
          </p>
        </div>
      </div>
    </header>
  );
}
