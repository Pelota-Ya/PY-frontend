import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GET, POST } from './route';

const upstream = vi.fn<typeof fetch>();
const ctx = (action: string) => ({ params: Promise.resolve({ action }) });
const sent = () => new Headers(upstream.mock.calls[0]![1]!.headers);

beforeEach(() => {
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://api.test');
  vi.stubEnv('WEB_PROXY_SECRET', 'secreto');
  upstream.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('pasa el pedido a la API con el origen, la sesión y la IP, y devuelve la cookie y el estado', async () => {
  const cookie = 'py_player_session=nueva; Path=/; HttpOnly; SameSite=Lax';
  const headers = new Headers([
    ['Set-Cookie', cookie],
    ['Set-Cookie', 'del_hosting=1; Domain=.web.test'],
  ]);
  upstream.mockResolvedValue(new Response('{"player":null}', { status: 201, headers }));
  const req = new NextRequest('http://web.test/api/player/register', {
    method: 'POST',
    body: '{"name":"Ana"}',
    headers: {
      'content-type': 'application/json',
      origin: 'http://web.test',
      cookie: 'py_player_session=vieja.con.firma; otra=1',
      'x-real-ip': '181.20.30.40',
    },
  });
  const res = await POST(req, ctx('register'));

  expect(upstream.mock.calls[0]![0]).toBe('http://api.test/public/player/register');
  expect(upstream.mock.calls[0]![1]!.body).toBe('{"name":"Ana"}');
  expect(sent().get('origin')).toBe('http://web.test');
  expect(sent().get('cookie')).toBe('py_player_session=vieja.con.firma');
  expect(sent().get('x-web-proxy-secret')).toBe('secreto');
  expect(sent().get('x-web-client-ip')).toBe('181.20.30.40');
  expect(res.status).toBe(201);
  expect(res.headers.getSetCookie()).toEqual([cookie]);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual({ player: null });
});

it.each(['a%3B%20py_session%3Dx', 'a.b.c%0D%0Ax'])('no reenvía una sesión con forma rara: %s', async (value) => {
  upstream.mockResolvedValue(new Response('{}'));
  const req = new NextRequest('http://web.test/api/player/me', { headers: { cookie: `py_player_session=${value}` } });
  expect((await GET(req, ctx('me'))).status).toBe(200);
  expect(sent().has('cookie')).toBe(false);
});

it.each(['bookings', 'cancel-booking'])('deja pasar los turnos de la cuenta: %s', async (action) => {
  upstream.mockResolvedValue(new Response('{}'));
  const req = new NextRequest(`http://web.test/api/player/${action}`, { method: 'POST', body: '{}' });
  expect((await POST(req, ctx(action))).status).toBe(200);
  expect(String(upstream.mock.calls[0]![0])).toMatch(new RegExp(`/public/player/${action}$`));
});

it('no deja llegar a otras rutas de la API', async () => {
  const res = await GET(new NextRequest('http://web.test/api/player/x'), ctx('../clubs'));
  expect(res.status).toBe(404);
  expect(upstream).not.toHaveBeenCalled();
});

it('si la API no responde, devuelve un error que la pantalla sabe mostrar', async () => {
  upstream.mockRejectedValue(new TypeError('fetch failed'));
  const res = await GET(new NextRequest('http://web.test/api/player/me'), ctx('me'));
  expect(res.status).toBe(502);
  expect(await res.json()).toMatchObject({ code: 'API_DOWN', message: expect.any(String) });
});
