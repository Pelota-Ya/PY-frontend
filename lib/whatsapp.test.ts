import { describe, expect, it } from 'vitest';
import { whatsappUrl } from './whatsapp';

describe('whatsappUrl', () => {
  it('arma el link de WhatsApp con el mensaje ya escrito', () => {
    expect(whatsappUrl('+54 9 11 2345-6789', 'Hola, tengo un club')).toBe(
      'https://wa.me/5491123456789?text=Hola%2C%20tengo%20un%20club',
    );
  });

  it('sin número cargado (o incompleto) no hay link', () => {
    expect(whatsappUrl(undefined, 'Hola')).toBeNull();
    expect(whatsappUrl('', 'Hola')).toBeNull();
    expect(whatsappUrl('1234', 'Hola')).toBeNull();
  });
});
