import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VisitBatch } from '@/lib/types/visits';

const record = vi.fn<(slug: string, batch: VisitBatch) => Promise<unknown>>();
vi.mock('@/lib/services/public.service', () => ({ visitsService: { record } }));

const SEND = 5_000;
let store: Map<string, string>;
let hide: () => void;

/** El módulo de cero, como al recargar la página. El storage de la pestaña sobrevive. */
async function load() {
  vi.resetModules();
  return { ...(await import('@/lib/track')), ...(await import('@/lib/api-client')) };
}
const sent = () => record.mock.calls.flatMap(([, b]) => b.events);
const names = () => sent().map((e) => e.name);

beforeEach(() => {
  vi.useFakeTimers();
  record.mockReset().mockResolvedValue({});
  store = new Map();
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
    matchMedia: () => ({ matches: true }),
    addEventListener: vi.fn(),
  });
  vi.stubGlobal('document', {
    visibilityState: 'hidden',
    addEventListener: (_: string, fn: () => void) => (hide = fn),
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('track', () => {
  it('manda los eventos juntos, en orden y con los segundos desde que empezó la visita', async () => {
    const { track } = await load();
    track('club', 'club_view');
    vi.advanceTimersByTime(3_000);
    track('club', 'confirm_view');
    expect(record).not.toHaveBeenCalled();
    vi.advanceTimersByTime(SEND);
    expect(record).toHaveBeenCalledTimes(1);
    const [slug, batch] = record.mock.calls[0];
    expect(slug).toBe('club');
    expect(batch.device).toBe('mobile');
    expect(batch.events).toEqual([
      { seq: 0, name: 'club_view', elapsedSeconds: 0 },
      { seq: 1, name: 'confirm_view', elapsedSeconds: 3 },
    ]);
  });

  it('manda el turno buscado (día de la semana y hora, sin la fecha) solo cuando se lo pasan', async () => {
    const { track, wantedDay, wantedSlot } = await load();
    track('club', 'no_slots', undefined, wantedDay('2026-12-03'));
    track('club', 'slot_selected', undefined, wantedSlot('2026-12-04T00:30:00.000Z', 'America/Argentina/Buenos_Aires'));
    track('club', 'booked');
    hide();
    expect(sent()).toEqual([
      { seq: 0, name: 'no_slots', wantedDay: 4, elapsedSeconds: 0 },
      { seq: 1, name: 'slot_selected', wantedDay: 4, wantedHour: 21, elapsedSeconds: 0 },
      { seq: 2, name: 'booked', elapsedSeconds: 0 },
    ]);
  });

  it('el turno de la madrugada es del día en que empieza, en la zona del club', async () => {
    const { wantedSlot } = await load();
    // Sábado 5/12 a la 1:00 en Argentina (04:00 UTC).
    expect(wantedSlot('2026-12-05T04:00:00.000Z', 'America/Argentina/Buenos_Aires')).toEqual({
      wantedDay: 6,
      wantedHour: 1,
    });
    // Domingo 6/12 a las 00:00: hora 0, no 24.
    expect(wantedSlot('2026-12-06T03:00:00.000Z', 'America/Argentina/Buenos_Aires')).toEqual({
      wantedDay: 0,
      wantedHour: 0,
    });
  });

  it('la misma pantalla dos veces seguidas cuenta una; un toque repetido, todas', async () => {
    const { track } = await load();
    for (const n of ['club_view', 'club_view', 'confirm_view', 'day_changed', 'day_changed'] as const) track('club', n);
    hide();
    expect(names()).toEqual(['club_view', 'confirm_view', 'day_changed', 'day_changed']);
  });

  it('al recargar sigue la misma visita; después de horas sin usarla, empieza otra', async () => {
    (await load()).track('club', 'club_view');
    hide();
    (await load()).track('club', 'confirm_view');
    hide();
    vi.advanceTimersByTime(5 * 3600_000);
    (await load()).track('club', 'confirm_view');
    hide();
    const [a, b, c] = record.mock.calls.map(([, batch]) => batch);
    expect(b.visitId).toBe(a.visitId);
    expect(b.events[0].seq).toBe(1);
    expect(c.visitId).not.toBe(a.visitId);
    expect(c.events[0].seq).toBe(0);
  });

  it('al volver a una página vieja con "atrás", sigue el orden de la pestaña y no repite números', async () => {
    const old = await load();
    old.track('club', 'club_view');
    hide();
    (await load()).track('club', 'confirm_view');
    hide();
    old.track('club', 'day_changed');
    vi.advanceTimersByTime(SEND);
    expect(sent().map((e) => e.seq)).toEqual([0, 1, 2]);
  });

  it('respeta los topes de la API: tandas de 20 y hasta el evento 200', async () => {
    const { track } = await load();
    for (let i = 0; i < 250; i++) track('club', 'day_changed');
    hide();
    expect(Math.max(...record.mock.calls.map(([, b]) => b.events.length))).toBe(20);
    expect(sent().at(-1)?.seq).toBe(200);
  });

  it('no mezcla clubes en una tanda', async () => {
    const { track } = await load();
    track('uno', 'club_view');
    track('dos', 'club_view');
    hide();
    const [a, b] = record.mock.calls;
    expect([a[0], b[0]]).toEqual(['uno', 'dos']);
    expect(a[1].visitId).not.toBe(b[1].visitId);
  });

  it('sin señal, lo manda con la próxima tanda; si la API lo rechaza, no insiste', async () => {
    const { track, ApiError } = await load();
    record.mockRejectedValueOnce(new ApiError(0, 'NETWORK', '-'));
    track('club', 'club_view');
    await vi.advanceTimersByTimeAsync(SEND);
    record.mockClear().mockRejectedValueOnce(new ApiError(429, 'UNKNOWN', '-'));
    track('club', 'confirm_view');
    await vi.advanceTimersByTimeAsync(SEND);
    expect(names()).toEqual(['club_view', 'confirm_view']);
    record.mockClear();
    track('club', 'went_back');
    await vi.advanceTimersByTimeAsync(SEND);
    expect(names()).toEqual(['went_back']);
  });

  it('si la pestaña no deja guardar, la visita sigue en memoria; si nada anda, no tira error', async () => {
    const blocked = () => {
      throw new Error('bloqueado');
    };
    Object.assign(window, { sessionStorage: { getItem: blocked, setItem: blocked } });
    const { track } = await load();
    track('club', 'club_view');
    track('club', 'confirm_view');
    hide();
    expect(sent().map((e) => e.seq)).toEqual([0, 1]);

    vi.stubGlobal('crypto', {});
    const broken = await load();
    expect(() => broken.track('club', 'club_view')).not.toThrow();
  });
});

describe('reasonOf', () => {
  it('antes de cambiar de página manda lo pendiente sin esperar la tanda, y no frena más del tope', async () => {
    const { track, flushBeforeLeaving } = await load();
    track('club', 'account_offer_view');
    track('club', 'account_offer_tapped');
    await flushBeforeLeaving();
    expect(names()).toEqual(['account_offer_view', 'account_offer_tapped']);

    record.mockReturnValue(new Promise(() => {})); // La API no contesta.
    track('club', 'went_back');
    let done = false;
    void flushBeforeLeaving(800).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(799);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
  });

  it('traduce el código de la API, y lo desconocido es "other"', async () => {
    const { reasonOf, ApiError } = await load();
    expect(reasonOf(new ApiError(409, 'SLOT_TAKEN', '-'))).toBe('slot_taken');
    expect(reasonOf(new ApiError(500, 'RARO', '-'))).toBe('other');
    expect(reasonOf(new Error('x'))).toBe('other');
  });
});
