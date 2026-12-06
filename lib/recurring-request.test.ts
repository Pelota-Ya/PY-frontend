import { describe, expect, it } from 'vitest';
import { recurringRequestNote, weekdayPlural } from './recurring-request';

const TZ = 'America/Argentina/Buenos_Aires';
// Martes 8/12 a las 21:00 en Buenos Aires (00:00 UTC del miércoles).
const b = (
  recurringRequest: 'pending' | 'approved' | 'rejected' | null,
  status: 'confirmed' | 'cancelled' = 'confirmed',
) => ({
  recurringRequest,
  status,
  startsAt: '2026-12-09T00:00:00.000Z',
  club: { name: 'Club', slug: 'c', address: '-', phone: null, timezone: TZ, playersChooseCourt: false },
});

describe('weekdayPlural', () => {
  it('usa el día en la zona del club y lo pone en plural', () => {
    expect(weekdayPlural('2026-12-09T00:00:00.000Z', TZ)).toBe('los martes');
    expect(weekdayPlural('2026-12-12T15:00:00.000Z', TZ)).toBe('los sábados');
    expect(weekdayPlural('2026-12-13T15:00:00.000Z', TZ)).toBe('los domingos');
  });
});

describe('recurringRequestNote', () => {
  it('pendiente: le dice que el club le avisa por WhatsApp', () => {
    expect(recurringRequestNote(b('pending'))).toEqual({
      tone: 'info',
      text: 'Le pediste al club este horario fijo, los martes a las 21:00. Te va a avisar por WhatsApp si te lo puede dejar.',
    });
  });

  it('aprobado y no aprobado', () => {
    expect(recurringRequestNote(b('approved'))?.text).toBe(
      'Es tu turno fijo: el club te lo dejó los martes a las 21:00.',
    );
    expect(recurringRequestNote(b('rejected'))?.text).toBe(
      'El club no pudo dejarte fijo los martes a las 21:00, pero este turno sigue en pie.',
    );
  });

  it('sin pedido o con la reserva cancelada no dice nada', () => {
    expect(recurringRequestNote(b(null))).toBeNull();
    expect(recurringRequestNote(b('approved', 'cancelled'))).toBeNull();
  });
});
