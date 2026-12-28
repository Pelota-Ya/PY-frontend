import { describe, expect, it } from 'vitest';
import { bookingScreen, canCancelOnline, nextBooking, splitBookings } from './booking-status';
import type { PublicBooking } from './types/public';

const now = new Date('2026-12-01T18:00:00-03:00');
const until = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString();

describe('bookingScreen', () => {
  const b = (
    status: 'pending_approval' | 'confirmed' | 'cancelled',
    cancelledBy: 'customer' | 'club' | 'system' | null = null,
    cancelReason: 'approval_expired' | null = null,
  ) => ({ status, cancelledBy, cancelReason });

  it('pendiente y confirmada', () => {
    expect(bookingScreen(b('pending_approval'))).toBe('pending');
    expect(bookingScreen(b('confirmed'))).toBe('confirmed');
  });

  it('"Cancelaste" solo si la canceló el jugador', () => {
    expect(bookingScreen(b('cancelled', 'customer'))).toBe('cancelled');
    expect(bookingScreen(b('cancelled', 'club'))).toBe('club-cancelled');
  });

  it('vencida sin confirmar', () => {
    expect(bookingScreen(b('cancelled', 'system', 'approval_expired'))).toBe('expired');
  });
});

describe('canCancelOnline', () => {
  it('una confirmada solo hasta el límite de la política', () => {
    expect(canCancelOnline({ status: 'confirmed', cancellableUntil: until(1) }, now)).toBe(true);
    expect(canCancelOnline({ status: 'confirmed', cancellableUntil: until(-1) }, now)).toBe(false);
  });

  it('una pendiente se puede soltar siempre, aunque haya pasado el límite', () => {
    expect(canCancelOnline({ status: 'pending_approval', cancellableUntil: until(-1) }, now)).toBe(true);
  });

  it('una cancelada no', () => {
    expect(canCancelOnline({ status: 'cancelled', cancellableUntil: until(5) }, now)).toBe(false);
  });
});

it('splitBookings: por jugar desde el más próximo (incluye el que se está jugando) y anteriores desde el último', () => {
  const b = (id: string, status: 'confirmed' | 'pending_approval' | 'cancelled' | 'no_show', start: number) => ({
    id,
    status,
    startsAt: until(start),
    endsAt: until(start + 1),
  });
  const { upcoming, past } = splitBookings(
    [
      b('lejano', 'pending_approval', 48),
      b('cancelado', 'cancelled', 24),
      b('proximo', 'confirmed', 2),
      b('jugando', 'confirmed', -0.5),
      b('recien-termino', 'confirmed', -1),
      b('ausente', 'no_show', -24),
    ],
    now,
  );
  expect(upcoming.map((x) => x.id)).toEqual(['jugando', 'proximo', 'lejano']);
  expect(past.map((x) => x.id)).toEqual(['cancelado', 'recien-termino', 'ausente']);
});

describe('nextBooking', () => {
  const b = (slug: string, start: number) => ({
    status: 'confirmed' as const,
    startsAt: until(start),
    endsAt: until(start + 1),
    club: { slug } as PublicBooking['club'],
  });

  it('saltea el que ya empezó y elige el más cercano', () => {
    expect(nextBooking([b('a', 30), b('a', -0.5), b('b', 3)], undefined, now)?.club.slug).toBe('b');
  });

  it('con slug mira solo los de ese club', () => {
    expect(nextBooking([b('a', 30), b('b', 3)], 'a', now)?.startsAt).toBe(until(30));
    expect(nextBooking([b('b', 3)], 'a', now)).toBeUndefined();
  });

  it('sin turnos no hay próximo', () => expect(nextBooking([], undefined, now)).toBeUndefined());
});
