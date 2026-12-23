import { describe, expect, it } from 'vitest';
import { dayPages, pageMonths, pageOf } from '@/lib/day-pages';

describe('dayPages', () => {
  it('corta la ventana de reserva en semanas desde hoy', () => {
    const pages = dayPages('2026-12-23', 14);
    expect(pages.map((p) => p.length)).toEqual([7, 7, 7]);
    expect(pages[0][0]).toBe('2026-12-23');
    expect(pages[1][0]).toBe('2026-12-30');
  });

  it('la última página muestra los últimos 7 días en vez de quedar casi vacía', () => {
    const last = dayPages('2026-12-23', 14).at(-1);
    expect(last?.[0]).toBe('2026-12-31');
    expect(last?.at(-1)).toBe('2027-01-06');
  });

  it('con una ventana corta queda una sola página', () => {
    expect(dayPages('2026-12-23', 3)).toEqual([['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26']]);
  });
});

describe('pageOf', () => {
  const pages = dayPages('2026-12-23', 14);
  it('encuentra la página de la fecha elegida', () => {
    expect(pageOf(pages, '2026-12-23')).toBe(0);
    expect(pageOf(pages, '2027-01-02')).toBe(1);
    expect(pageOf(pages, '2027-01-06')).toBe(2);
    expect(pageOf(pages, '2026-12-31')).toBe(1); // repetida: gana la primera página donde aparece
  });
  it('vuelve a la primera si la fecha no está', () => {
    expect(pageOf(pages, '2027-03-01')).toBe(0);
  });
});

describe('pageMonths', () => {
  it('nombra el mes, o los dos si la semana cruza de mes', () => {
    expect(pageMonths(['2026-12-01', '2026-12-07'])).toBe('diciembre');
    expect(pageMonths(['2026-12-30', '2027-01-05'])).toBe('diciembre – enero');
  });
});
