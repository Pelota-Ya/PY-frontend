import type { NextRequest } from 'next/server';

const ACTIONS = new Set(['me', 'google', 'register', 'login', 'logout', 'bookings', 'cancel-booking']);
const SESSION_COOKIE = 'py_player_session';

const failure = (status: number, code: string, message: string) =>
  Response.json({ statusCode: status, code, message }, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Pasa los pedidos de la cuenta del jugador a la API desde el dominio de la web. Así la cookie de sesión la pone este
 * dominio: Safari borra a los 7 días la que pone un subdominio alojado en otro proveedor (`api.`), aunque dure más.
 */
async function forward(req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!ACTIONS.has(action)) return failure(404, 'NOT_FOUND', 'No existe.');

  const headers = new Headers();
  for (const name of ['content-type', 'origin']) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value); // `origin`: la API frena los pedidos que arma otro sitio.
  }
  const session = req.cookies.get(SESSION_COOKIE);
  // Solo un JWT: el valor llega decodificado y podría traer otras cookies o saltos de línea.
  if (session && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(session.value))
    headers.set('cookie', `${SESSION_COOKIE}=${session.value}`);
  // La API ve la IP de este servidor: con el secreto le cree la del jugador, y el límite de pedidos es por persona.
  const secret = process.env.WEB_PROXY_SECRET;
  const ip = req.headers.get('x-real-ip'); // La pone el proxy de adelante (Caddy o Vercel) y pisa la que mande el navegador.
  if (secret && ip) {
    headers.set('x-web-proxy-secret', secret);
    headers.set('x-web-client-ip', ip);
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/player/${action}`, {
      method: req.method,
      headers,
      body: req.method === 'GET' ? undefined : await req.text(),
      cache: 'no-store',
      redirect: 'error', // Seguir una redirección le mandaría el secreto a otro sitio.
      signal: AbortSignal.timeout(10_000),
    });
    const out = new Headers({ 'Cache-Control': 'no-store', 'Content-Type': 'application/json' });
    for (const cookie of res.headers.getSetCookie()) {
      if (cookie.startsWith(`${SESSION_COOKIE}=`)) out.append('Set-Cookie', cookie);
    }
    return new Response(await res.text(), { status: res.status, headers: out });
  } catch {
    return failure(502, 'API_DOWN', 'No pudimos conectarnos. Probá de nuevo.');
  }
}

export { forward as GET, forward as PATCH, forward as POST };
