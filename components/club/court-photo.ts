/**
 * Foto de cancha del header del perfil, por deporte. Los deportes sin foto (vóley, handball…) usan el header verde.
 * Autores y licencias: public/canchas/CREDITOS.md.
 */
const PHOTOS: Record<string, { src: string; position: string }> = {
  futbol5: { src: '/canchas/futbol.jpg', position: '50% 52%' },
  futbol7: { src: '/canchas/futbol.jpg', position: '50% 52%' },
  futbol11: { src: '/canchas/futbol.jpg', position: '50% 52%' },
  padel: { src: '/canchas/padel.jpg', position: '50% 40%' },
  tenis: { src: '/canchas/tenis.jpg', position: '50% 30%' },
};

export const courtPhoto = (sportCode: string | undefined) => (sportCode ? PHOTOS[sportCode] : undefined) ?? null;
