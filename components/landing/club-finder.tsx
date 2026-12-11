'use client';

import { Search, Share2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ClubCard } from '@/components/landing/club-card';
import { Chip } from '@/components/ui-pasto';
import { allSports, filterClubs } from '@/lib/directory';
import type { DirectoryClub } from '@/lib/types/public';

const SHARE = `https://wa.me/?text=${encodeURIComponent('Mirá Pelota Ya: tus jugadores reservan la cancha online, sin app. https://pelotaya.com.ar')}`;

/** Buscador de la landing: filtra en el navegador (son pocos clubes) por texto y deporte. */
export function ClubFinder({ clubs }: { clubs: DirectoryClub[] }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  // Con señal mala el jugador escribe antes de que cargue el JS: se toma lo que ya está en la caja.
  useEffect(() => {
    if (input.current?.value) setQuery(input.current.value);
  }, []);
  const [sport, setSport] = useState<string | null>(null);
  const sports = allSports(clubs);
  const shown = filterClubs(clubs, query, sport);
  const sportName = sports.find((s) => s.code === sport)?.name;

  return (
    <>
      <div className="bg-foreground pb-7">
        <div className="mx-auto max-w-[1120px] px-5 lg:px-10">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-[760px]">
            <label htmlFor="buscar-club" className="sr-only">
              Buscar club por nombre, calle o ciudad
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              ref={input}
              maxLength={80}
              id="buscar-club"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Club, calle o ciudad"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-14 w-full appearance-none rounded-[var(--radius)] border-[1.5px] border-transparent bg-card pr-12 pl-12 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-accent/40 [&::-webkit-search-cancel-button]:hidden lg:h-16 lg:text-lg"
            />
            {query && (
              <button
                type="button"
                aria-label="Borrar la búsqueda"
                onClick={() => {
                  setQuery('');
                  input.current?.focus();
                }}
                className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground"
              >
                <X className="size-5" />
              </button>
            )}
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-5 pb-10 lg:px-10">
        {sports.length > 1 && (
          <div role="group" aria-label="Deporte" className="-mx-5 flex gap-2 overflow-x-auto px-5 pt-4 lg:mx-0 lg:px-0">
            <Chip active={sport === null} onClick={() => setSport(null)}>
              Todos
            </Chip>
            {sports.map((s) => (
              <Chip key={s.code} active={sport === s.code} onClick={() => setSport(sport === s.code ? null : s.code)}>
                {s.name}
              </Chip>
            ))}
          </div>
        )}

        <p aria-live="polite" className="mt-5 text-[13px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
          {shown.length === 1 ? '1 club' : `${shown.length} clubes`}
        </p>

        {shown.length > 0 ? (
          <ul className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((c) => (
              <li key={c.slug} className="grid">
                <ClubCard club={c} query={query} sport={sport} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-2 rounded-[calc(var(--radius)+4px)] border bg-card p-5">
            <p className="font-bold break-words">
              {query.trim()
                ? `No encontramos «${query.trim()}»${sportName ? ` con ${sportName}` : ''}`
                : `Todavía no hay clubes con ${sportName}`}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Probá con otra palabra, la calle o la ciudad. Si tu club todavía no está, contale que existe Pelota Ya.
            </p>
            <a
              href={SHARE}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex h-11 items-center gap-2 rounded-[var(--radius)] border-[1.5px] px-4 text-[15px] font-bold"
            >
              <Share2 className="size-5" aria-hidden /> Pasale el link al club
            </a>
          </div>
        )}
      </div>
    </>
  );
}
