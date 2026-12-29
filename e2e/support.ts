import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, request, type APIRequestContext, type Page } from '@playwright/test';

export const STATE_FILE = resolve(__dirname, '.state.json');
export const API = 'http://localhost:3001';
const TZ = 'America/Argentina/Buenos_Aires';

/** Lo que crea `npm run seed:e2e` en la API: club, canchas y credenciales de esta corrida. */
export type E2EState = {
  club: { id: string; slug: string; name: string };
  courts: { id: string; name: string }[];
  owner: { email: string; password: string };
};
export const seed = (): E2EState => JSON.parse(readFileSync(STATE_FILE, 'utf8'));

/** Fecha del club (YYYY-MM-DD) dentro de `days` días. */
export function clubDate(days: number) {
  return new Date(Date.now() + days * 86_400_000).toLocaleDateString('en-CA', { timeZone: TZ });
}

/** Celular argentino que ninguna otra prueba usó: el tope de reservas web es por número. */
export function newPhone() {
  const n = String(Math.floor(Math.random() * 1e7)).padStart(7, '0');
  return `11 4${n.slice(0, 3)}-${n.slice(3)}`;
}

/** Lo que el navegador frena por la CSP en esta página, desde que se llama (antes del primer `goto`). */
export async function cspBlocks(page: Page) {
  const blocked: string[] = [];
  await page.exposeFunction('reportCspBlock', (b: string) => blocked.push(b));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { reportCspBlock: (b: string) => void }).reportCspBlock(
        `${e.effectiveDirective} ${e.blockedURI} en ${location.pathname}`,
      ),
    );
  });
  return blocked;
}

/** Algo que hace la dueña por la API del panel, en un contexto aparte (su sesión no queda en el navegador del jugador). */
async function asOwner<T>(fn: (api: APIRequestContext) => Promise<T>): Promise<T> {
  const api = await request.newContext({ baseURL: API });
  try {
    const login = await api.post('/auth/login', { data: seed().owner });
    expect(login.ok(), await login.text()).toBe(true);
    return await fn(api);
  } finally {
    await api.dispose();
  }
}

/** Reserva manual de la dueña (para ocupar un horario "por otro lado"). */
export function ownerBooking({ courtId, date, hour }: { courtId: string; date: string; hour: number }) {
  return asOwner(async (api) => {
    const start = new Date(`${date}T${String(hour).padStart(2, '0')}:00:00-03:00`); // Argentina no tiene horario de verano
    const r = await api.post(`/clubs/${seed().club.id}/bookings`, {
      data: {
        kind: 'booking',
        courtId,
        startsAt: start.toISOString(),
        endsAt: new Date(start.getTime() + 60 * 60_000).toISOString(),
        customerName: 'Ocupado Por Teléfono',
        customerPhone: newPhone(),
      },
    });
    expect(r.status(), await r.text()).toBe(201);
  });
}

/** Cambia ajustes de las reservas web del club. Los que no se pasan, como los deja el seed. */
export function setWebBookings(changes: { requireApprovalForNew?: boolean; playersChooseCourt?: boolean }) {
  return asOwner(async (api) => {
    const r = await api.patch(`/clubs/${seed().club.id}/settings/web-bookings`, {
      data: {
        maxActiveNew: 2,
        maxActiveKnown: 7,
        requireApprovalForNew: false,
        burstThreshold: 4,
        burstWindowMinutes: 30,
        playersChooseCourt: false,
        ...changes,
      },
    });
    expect(r.ok(), await r.text()).toBe(true);
  });
}

/** El club pide (o deja de pedir) aprobar a mano las reservas de números nuevos. */
export const setApprovalForNew = (on: boolean) => setWebBookings({ requireApprovalForNew: on });
