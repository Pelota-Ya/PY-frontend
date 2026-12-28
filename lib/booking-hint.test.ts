import { describe, expect, it } from 'vitest';
import { expectsBooking } from './booking-hint';

const now = new Date('2026-12-01T12:00:00Z');
const hint = (startsAt: string, endsAt: string) =>
  JSON.stringify([{ status: 'confirmed', startsAt, endsAt, club: { slug: 'los-aromos' } }]);

describe('expectsBooking', () => {
  const next = hint('2026-12-01T20:00:00Z', '2026-12-01T21:00:00Z');

  it('espera la tarjeta si queda un turno por jugar, en ese club', () => {
    expect(expectsBooking(next, undefined, now)).toBe(true);
    expect(expectsBooking(next, 'los-aromos', now)).toBe(true);
    expect(expectsBooking(next, 'otro-club', now)).toBe(false);
  });

  it('no la espera si el turno ya empezó, no hay nada guardado o está roto', () => {
    expect(expectsBooking(hint('2026-12-01T11:30:00Z', '2026-12-01T12:30:00Z'), undefined, now)).toBe(false);
    expect(expectsBooking(null, undefined, now)).toBe(false);
    expect(expectsBooking('{', undefined, now)).toBe(false);
    expect(expectsBooking('{}', undefined, now)).toBe(false);
  });
});
