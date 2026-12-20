const BASE = 'http://pelota-ya.invalid';

/** A dónde volver después de entrar. Solo rutas de esta web: un link armado no puede mandar a otro sitio. */
export function returnPath(value: string | null): string | null {
  if (!value?.startsWith('/') || !URL.canParse(value, BASE)) return null;
  const url = new URL(value, BASE);
  if (url.origin !== BASE || url.pathname.startsWith('//')) return null;
  return url.pathname + url.search;
}

export const loginHref = (back: string) => `/login?volver=${encodeURIComponent(back)}`;
