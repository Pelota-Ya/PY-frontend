import { describe, expect, it } from 'vitest';
import { bookingQuery, dayOfSlot } from './booking-query';

const TZ = 'America/Argentina/Buenos_Aires';

describe('bookingQuery', () => {
  it('lleva SIEMPRE deporte, fecha, hora y cancha (aunque se hayan usado los valores por defecto)', () => {
    const q = new URLSearchParams(
      bookingQuery({ sport: 'futbol5', date: '2026-12-01', time: '2026-12-02T00:00:00.000Z', court: 'c1' }),
    );
    expect(Object.fromEntries(q)).toEqual({
      deporte: 'futbol5',
      fecha: '2026-12-01',
      hora: '2026-12-02T00:00:00.000Z',
      cancha: 'c1',
    });
  });
});

describe('dayOfSlot', () => {
  it('el día del turno sale de la hora, en la zona del club (21:00 ARG = 00:00 UTC del día siguiente)', () => {
    expect(dayOfSlot('2026-12-02T00:00:00.000Z', TZ)).toBe('2026-12-01');
  });
});
