import { describe, expect, it } from 'vitest';
import { openGalleryLabel, slideIndex } from './gallery';

describe('slideIndex', () => {
  it('redondea a la foto más cercana mientras se desliza', () => {
    expect(slideIndex(0, 375, 5)).toBe(0);
    expect(slideIndex(180, 375, 5)).toBe(0);
    expect(slideIndex(200, 375, 5)).toBe(1);
    expect(slideIndex(375 * 3, 375, 5)).toBe(3);
  });

  it('no se pasa de la primera ni de la última (rebote de iOS)', () => {
    expect(slideIndex(-40, 375, 5)).toBe(0);
    expect(slideIndex(375 * 6, 375, 5)).toBe(4);
  });

  it('sin ancho todavía (antes de dibujarse) es la primera', () => {
    expect(slideIndex(100, 0, 5)).toBe(0);
  });
});

describe('openGalleryLabel', () => {
  it('singular y plural', () => {
    expect(openGalleryLabel('Club Los Aromos', 1)).toBe('Ver la foto de Club Los Aromos');
    expect(openGalleryLabel('Club Los Aromos', 6)).toBe('Ver las 6 fotos de Club Los Aromos');
  });
});
