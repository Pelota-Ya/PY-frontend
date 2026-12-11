import { describe, expect, it } from 'vitest';
import { allSports, filterClubs, fold, highlight, slotHref } from './directory';
import type { DirectoryClub } from './types/public';

const club = (name: string, sports: [string, string][], extra: Partial<DirectoryClub> = {}): DirectoryClub => ({
  name,
  slug: name.toLowerCase().replace(/\s+/g, '-'),
  address: 'Av. San Martín 1450',
  city: 'Pergamino',
  timezone: 'America/Argentina/Buenos_Aires',
  sports: sports.map(([code, n]) => ({ code, name: n })),
  today: '2026-12-08',
  slots: [],
  slotsDate: '2026-12-08',
  ...extra,
});

const aromos = club('Club Los Aromos', [
  ['futbol5', 'Fútbol 5'],
  ['padel', 'Pádel'],
]);
const potrero = club('Complejo El Potrero', [['futbol7', 'Fútbol 7']], { address: 'Ruta 5 km 3', city: 'Junín' });

describe('buscador de la landing', () => {
  it('fold saca tildes y mayúsculas sin cambiar el largo', () => {
    expect(fold('Pádel Ñandú')).toBe('padel nandu');
    expect(fold('Pádel Ñandú')).toHaveLength('Pádel Ñandú'.length);
  });

  it('busca por nombre, dirección, ciudad y deporte, sin tildes', () => {
    expect(filterClubs([aromos, potrero], 'aro', null)).toEqual([aromos]);
    expect(filterClubs([aromos, potrero], 'junin', null)).toEqual([potrero]);
    expect(filterClubs([aromos, potrero], 'padel', null)).toEqual([aromos]);
    expect(filterClubs([aromos, potrero], 'san martin', null)).toEqual([aromos]);
  });

  it('todas las palabras tienen que aparecer', () => {
    expect(filterClubs([aromos, potrero], 'aromos junin', null)).toEqual([]);
  });

  it('el filtro de deporte se suma a lo escrito', () => {
    expect(filterClubs([aromos, potrero], '', 'futbol7')).toEqual([potrero]);
    expect(filterClubs([aromos, potrero], 'aromos', 'futbol7')).toEqual([]);
    expect(filterClubs([aromos, potrero], '  ', null)).toEqual([aromos, potrero]);
  });

  it('resalta lo buscado respetando las tildes del original', () => {
    expect(highlight('Pádel Norte', 'pad')).toEqual([
      { text: 'Pád', match: true },
      { text: 'el Norte', match: false },
    ]);
    expect(highlight('Club', '')).toEqual([{ text: 'Club', match: false }]);
  });

  it('deportes de todos los clubes sin repetir', () => {
    expect(allSports([aromos, potrero, aromos]).map((s) => s.code)).toEqual(['futbol5', 'padel', 'futbol7']);
  });

  it('tocar un horario abre la grilla con deporte, día y hora', () => {
    const href = slotHref(aromos, { startsAt: '2026-12-09T00:00:00.000Z', sportCode: 'padel' });
    expect(href).toBe('/club-los-aromos/reservar?deporte=padel&fecha=2026-12-08&hora=2026-12-09T00%3A00%3A00.000Z');
  });
});
