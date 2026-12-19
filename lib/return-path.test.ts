import { describe, expect, it } from 'vitest';
import { loginHref, returnPath } from './return-path';

describe('returnPath', () => {
  it('conserva el turno elegido', () => {
    const path = '/aromos/reservar/confirmar?deporte=futbol-5&hora=2026-12-20T00:00:00.000Z';
    expect(returnPath(new URL(loginHref(path), 'http://x').searchParams.get('volver'))).toBe(path);
  });

  it.each([
    null,
    '',
    'aromos',
    'https://malo.com',
    '//malo.com',
    '/\\malo.com',
    '/\t/malo.com',
    '/.//malo.com',
    'javascript:alert(1)',
  ])('rechaza %j', (value) => expect(returnPath(value)).toBeNull());
});
