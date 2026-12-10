import type { DirectoryClub } from '@/lib/types/public';

/** Minúsculas y sin tildes, letra por letra: el texto normalizado mide lo mismo que el original (para resaltar). */
export function fold(text: string): string {
  return [...text].map((ch) => ch.normalize('NFD')[0].toLowerCase()).join('');
}

/** Clubes que coinciden con lo escrito (nombre, dirección, ciudad o deporte) y con el deporte elegido. */
export function filterClubs(clubs: DirectoryClub[], query: string, sport: string | null): DirectoryClub[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return clubs.filter((c) => {
    if (sport && !c.sports.some((s) => s.code === sport)) return false;
    const haystack = fold([c.name, c.address, c.city, ...c.sports.map((s) => s.name)].join(' '));
    return words.every((w) => haystack.includes(w));
  });
}

/** Partes de `text` con `match: true` donde aparece alguna palabra buscada (para <mark>). */
export function highlight(text: string, query: string): { text: string; match: boolean }[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const folded = fold(text);
  const marked = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    for (let i = folded.indexOf(w); i !== -1; i = folded.indexOf(w, i + 1)) marked.fill(true, i, i + w.length);
  }
  const parts: { text: string; match: boolean }[] = [];
  [...text].forEach((ch, i) => {
    const last = parts[parts.length - 1];
    if (last && last.match === marked[i]) last.text += ch;
    else parts.push({ text: ch, match: marked[i] });
  });
  return parts;
}

/** Deportes de todos los clubes, sin repetir, en el orden en que aparecen. */
export function allSports(clubs: DirectoryClub[]): { code: string; name: string }[] {
  return [...new Map(clubs.flatMap((c) => c.sports).map((s) => [s.code, s])).values()];
}

/** "Elegí tu turno" del club con el deporte, el día y la hora ya elegidos (la cancha la elige la grilla). */
export function slotHref(club: DirectoryClub, slot: { startsAt: string; sportCode: string }): string {
  const qs = new URLSearchParams({ deporte: slot.sportCode, fecha: club.slotsDate, hora: slot.startsAt });
  return `/${club.slug}/reservar?${qs}`;
}
