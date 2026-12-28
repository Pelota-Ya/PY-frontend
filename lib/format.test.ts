import { describe, expect, it } from 'vitest';
import {
  courtLabel,
  formatDayShort,
  formatPrice,
  formatTime,
  groupByTime,
  localDate,
  periodOf,
  relativeDay,
} from './format';
import type { DayAvailability, PublicBooking } from './types/public';

const TZ = 'America/Argentina/Buenos_Aires';

describe('formatos', () => {
  it('precio sin centavos y con punto de miles', () => expect(formatPrice(38000)).toBe('$38.000'));
  it('día relativo, con el "hoy" del club y no el UTC', () => {
    const now = new Date('2026-12-01T01:00:00.000Z'); // Lunes 30/11, 22:00 en el club.
    expect(relativeDay('2026-12-01T02:00:00.000Z', TZ, now)).toBe('Hoy');
    expect(relativeDay('2026-12-02T00:00:00.000Z', TZ, now)).toBe('Mañana');
    expect(relativeDay('2026-12-06T00:00:00.000Z', TZ, now)).toBe('Sábado 5/12');
  });
  it('21:00 de Argentina es 00:00 UTC del día siguiente', () => {
    expect(formatTime('2026-12-02T00:00:00.000Z', TZ)).toBe('21:00');
    expect(localDate('2026-12-02T00:00:00.000Z', TZ)).toBe('2026-12-01');
  });
  it('el 1/12/2026 es martes', () => expect(formatDayShort('2026-12-01')).toBe('martes 1/12'));
  it('las 00:00 son madrugada y las 23:00 noche', () => {
    expect(periodOf('2026-12-02T03:00:00.000Z', TZ)).toBe('Madrugada');
    expect(periodOf('2026-12-02T02:00:00.000Z', TZ)).toBe('Noche');
  });
});

describe('groupByTime: canchas ocupadas', () => {
  it('cada horario lista también las canchas ocupadas o bloqueadas (para mostrarlas en gris)', () => {
    const day: DayAvailability = {
      date: '2026-12-01',
      timezone: TZ,
      courts: ['c1', 'c2'].map((id, i) => ({
        id,
        name: `Cancha ${i + 1}`,
        sportCode: 'futbol5',
        slotMinutes: 60,
        slots: [
          {
            startsAt: '2026-12-02T00:00:00.000Z',
            endsAt: '2026-12-02T01:00:00.000Z',
            price: 38000,
            available: i === 0,
          },
        ],
      })),
    };
    const [opt] = groupByTime(day);
    expect(opt.free.map((f) => f.courtName)).toEqual(['Cancha 1']);
    expect(opt.taken).toEqual([{ courtId: 'c2', courtName: 'Cancha 2' }]);
  });
});

describe('groupByTime: horario muy encima de la hora', () => {
  const day = (reasons: ('taken' | 'too_soon' | null)[]): DayAvailability => ({
    date: '2026-12-01',
    timezone: TZ,
    courts: reasons.map((unavailable, i) => ({
      id: `c${i + 1}`,
      name: `Cancha ${i + 1}`,
      sportCode: 'futbol5',
      slotMinutes: 60,
      slots: [
        {
          startsAt: '2026-12-02T00:00:00.000Z',
          endsAt: '2026-12-02T01:00:00.000Z',
          price: 38000,
          available: unavailable === null,
          unavailable,
        },
      ],
    })),
  });

  it('libre pero empieza en menos de la anticipación: "soon" (se reserva llamando), no cuenta como ocupada', () => {
    const [opt] = groupByTime(day(['taken', 'too_soon']));
    expect(opt.soon).toBe(true);
    expect(opt.free).toEqual([]);
    expect(opt.taken).toEqual([{ courtId: 'c1', courtName: 'Cancha 1' }]);
  });

  it('todas ocupadas: no es "soon" (llamar no sirve)', () => {
    expect(groupByTime(day(['taken', 'taken']))[0].soon).toBe(false);
  });

  it('sin motivo (API vieja) se trata como ocupada', () => {
    const d = day([null]);
    d.courts[0].slots[0] = { ...d.courts[0].slots[0], available: false, unavailable: undefined };
    expect(groupByTime(d)[0]).toMatchObject({ soon: false, taken: [{ courtId: 'c1' }] });
  });
});

describe('groupByTime', () => {
  const day: DayAvailability = {
    date: '2026-12-01',
    timezone: TZ,
    courts: [
      {
        id: 'c1',
        name: 'Cancha 1',
        sportCode: 'futbol5',
        slotMinutes: 60,
        slots: [
          { startsAt: '2026-12-01T23:00:00.000Z', endsAt: '2026-12-02T00:00:00.000Z', price: 38000, available: false },
          { startsAt: '2026-12-02T00:00:00.000Z', endsAt: '2026-12-02T01:00:00.000Z', price: 38000, available: true },
        ],
      },
      {
        id: 'c2',
        name: 'Cancha 2',
        sportCode: 'futbol5',
        slotMinutes: 60,
        slots: [
          { startsAt: '2026-12-01T23:00:00.000Z', endsAt: '2026-12-02T00:00:00.000Z', price: 36000, available: true },
          { startsAt: '2026-12-02T00:00:00.000Z', endsAt: '2026-12-02T01:00:00.000Z', price: 38000, available: true },
        ],
      },
    ],
  };

  it('junta las canchas por horario y cuenta las libres', () => {
    const opts = groupByTime(day);
    expect(opts.map((o) => [formatTime(o.startsAt, TZ), o.free.map((f) => f.courtName)])).toEqual([
      ['20:00', ['Cancha 2']],
      ['21:00', ['Cancha 1', 'Cancha 2']],
    ]);
  });

  it('un horario sin canchas libres queda con free vacío (se muestra "Ocupado")', () => {
    const allTaken = {
      ...day,
      courts: day.courts.map((c) => ({ ...c, slots: c.slots.map((s) => ({ ...s, available: false })) })),
    };
    expect(groupByTime(allTaken).every((o) => o.free.length === 0)).toBe(true);
  });

  it('el precio mínimo considera todas las canchas', () => expect(groupByTime(day)[0].minPrice).toBe(36000));
});

describe('precio y nombre cuando el club asigna la cancha', () => {
  const day: DayAvailability = {
    date: '2026-12-01',
    timezone: TZ,
    courts: [45000, 30000].map((price, i) => ({
      id: `c${i + 1}`,
      name: `Cancha ${i + 1}`,
      sportCode: 'futbol5',
      slotMinutes: 60,
      slots: [{ startsAt: '2026-12-02T00:00:00.000Z', endsAt: '2026-12-02T01:00:00.000Z', price, available: true }],
    })),
  };

  it('si el jugador elige, muestra el más barato; si no, el de la primera libre (lo que se cobra)', () => {
    expect(groupByTime(day)[0].minPrice).toBe(30000);
    expect(groupByTime(day, false)[0].minPrice).toBe(45000);
  });

  it('nombra el turno por la cancha o por el deporte', () => {
    const b = {
      court: { name: 'Cancha 2', sportName: 'Fútbol 5' },
      club: { playersChooseCourt: false },
    } as PublicBooking;
    expect(courtLabel(b)).toBe('Fútbol 5');
    expect(courtLabel({ ...b, club: { ...b.club, playersChooseCourt: true } })).toBe('Cancha 2');
  });
});
