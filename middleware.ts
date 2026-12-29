import { NextResponse, type NextRequest } from 'next/server';

const DEV = process.env.NODE_ENV === 'development';
const API = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001').origin;
const TURNSTILE = 'https://challenges.cloudflare.com';
// Con la ruta: el resto de accounts.google.com tiene direcciones que sirven para saltearse una CSP.
const GOOGLE = 'https://accounts.google.com/gsi/';

/** Qué puede cargar la web. Un script escrito en la página solo corre con el nonce de esa visita. */
function policy(nonce: string) {
  return [
    "default-src 'self'",
    // `next dev` usa eval para recargar los cambios.
    `script-src 'self' 'nonce-${nonce}' ${TURNSTILE} ${GOOGLE}client${DEV ? " 'unsafe-eval'" : ''}`,
    // Los atributos style de React y los estilos que agrega sonner no llevan nonce.
    `style-src 'self' 'unsafe-inline' ${GOOGLE}style`,
    // Las fotos de los clubes salen del almacenamiento de la API, que en local es http.
    `img-src 'self' data: blob: https:${DEV ? ' http:' : ''}`,
    `connect-src 'self' ${API} ${GOOGLE}${DEV ? ' ws:' : ''}`,
    `frame-src ${TURNSTILE} ${GOOGLE}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export function middleware(req: NextRequest) {
  const csp = policy(btoa(crypto.randomUUID()));
  // Next lee el nonce de este header del pedido y se lo pone a sus scripts.
  const headers = new Headers(req.headers);
  headers.set('Content-Security-Policy', csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', csp);
  return res;
}

// Afuera solo lo que no es una página: `/api/reserva/…` y `/_next/reserva/…` entran por `app/[slug]` y muestran un turno.
export const config = { matcher: '/((?!_next/static/|_next/image|_next/webpack-hmr|api/player/).*)' };
