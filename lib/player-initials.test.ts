import { describe, expect, it } from 'vitest';
import { playerInitials } from './player-initials';

describe('playerInitials', () => {
  it.each([
    ['Juana Prueba', 'JP'],
    ['  María de los Ángeles  Ñandú ', 'MÑ'],
    ['lucas', 'L'],
    ['', 'X'],
  ])('%j → %s', (name, expected) => {
    expect(playerInitials({ name, email: 'x@prueba.test' })).toBe(expected);
  });
});
