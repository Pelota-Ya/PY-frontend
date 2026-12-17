'use client';

import Link from 'next/link';
import { press } from '@/components/ui-pasto';
import { track } from '@/lib/track';
import { cn } from '@/lib/utils';
import { CLUB_COLUMN } from './club-column';

/** Selector de deporte del perfil: son links (cambian ?deporte= y se renderiza en el server). */
export function SportLinks({
  slug,
  sports,
  active,
}: {
  slug: string;
  sports: { code: string; name: string }[];
  active: string;
}) {
  if (sports.length < 2) return null;
  return (
    <nav aria-label="Deportes" className={cn('flex gap-2 overflow-x-auto px-5 pt-4 pb-1', CLUB_COLUMN)}>
      {sports.map((s) => (
        <Link
          key={s.code}
          href={`/${slug}?deporte=${s.code}`}
          scroll={false}
          onClick={() => track(slug, 'sport_changed')}
          aria-current={s.code === active ? 'page' : undefined}
          className={cn(
            'inline-flex h-11 shrink-0 items-center rounded-full border-[1.5px] px-4 text-sm font-semibold',
            press,
            s.code === active ? 'border-foreground bg-foreground text-background' : 'border-border bg-card',
          )}
        >
          {s.name}
        </Link>
      ))}
    </nav>
  );
}
