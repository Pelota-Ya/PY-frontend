import type { DirectoryClub } from '@/lib/types/public';

/** Minúsculas y sin tildes, letra por letra: el texto normalizado mide lo mismo que el original (para resaltar). */
export function fold(text: string): string {
  return [...text].map((ch) => ch.normalize('NFD')[0].toLowerCase()).join('');
}

/** Clubes que coinciden con lo escrito (nombre, dirección, ciudad, provincia o deporte), el deporte y la provincia. */
export function filterClubs(
  clubs: DirectoryClub[],
  query: string,
  sport: string | null,
  province: string | null = null,
): DirectoryClub[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return clubs.filter((c) => {
    if (sport && !c.sports.some((s) => s.code === sport)) return false;
    if (province && c.province?.code !== province) return false;
    const haystack = fold(
      [c.name, c.address, c.city, c.province?.name ?? '', ...c.sports.map((s) => s.name)].join(' '),
    );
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

/** Provincias donde hay clubes, sin repetir y en orden alfabético. */
export function allProvinces(clubs: DirectoryClub[]): { code: string; name: string }[] {
  const found = new Map(clubs.flatMap((c) => (c.province ? [[c.province.code, c.province] as const] : [])));
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Cookie con la última provincia elegida a mano. */
export const PROVINCE_COOKIE = 'py_provincia';
export const ALL_PROVINCES = 'todas';

/**
 * Provincia con la que abre la landing: la última que eligió la persona o, si nunca eligió, la de su conexión.
 * Nunca abre con una lista vacía, y la de la conexión no se usa si a algún club le falta la provincia: quedaría
 * escondido sin que nadie lo haya filtrado.
 */
export function initialProvince(
  clubs: DirectoryClub[],
  { chosen, detected }: { chosen?: string; detected?: string | null },
): string | null {
  if (chosen === ALL_PROVINCES) return null;
  const has = (code?: string | null) => clubs.some((c) => c.province && c.province.code === code);
  if (chosen && has(chosen)) return chosen;
  return detected && has(detected) && clubs.every((c) => c.province) ? detected : null;
}

/** El link del club con el deporte, el día y la hora ya elegidos (la cancha la elige la grilla). */
export function slotHref(club: DirectoryClub, slot: { startsAt: string; sportCode: string }): string {
  const qs = new URLSearchParams({ deporte: slot.sportCode, fecha: club.slotsDate, hora: slot.startsAt });
  return `/${club.slug}?${qs}`;
}
