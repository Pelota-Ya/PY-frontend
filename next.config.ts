import type { NextConfig } from 'next';

// Las site keys de prueba de Cloudflare dejan pasar a cualquiera: en un deploy de producción apagarían el captcha.
const TURNSTILE_TEST_SITE_KEY = /^[123]x0{20}[A-Z]{2}$/;
if (process.env.VERCEL_ENV === 'production') {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
  if (!key || TURNSTILE_TEST_SITE_KEY.test(key)) {
    throw new Error(
      'NEXT_PUBLIC_TURNSTILE_SITE_KEY falta o es la clave de PRUEBA de Cloudflare. Cargá la real en Vercel.',
    );
  }
  // Sin el secreto, la API contaría a todos los jugadores como uno solo en el límite de pedidos de la cuenta.
  if ((process.env.WEB_PROXY_SECRET ?? '').length < 32) {
    throw new Error('Falta WEB_PROXY_SECRET (el mismo valor que en la API). Cargalo en Vercel.');
  }
}

// La Content-Security-Policy va en middleware.ts: cambia en cada visita.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const nextConfig: NextConfig = {
  // El workspace de arriba tiene su propio package-lock.json: la raíz de esta app es esta carpeta.
  outputFileTracingRoot: __dirname,
  // La imagen de Docker lleva solo lo que hace falta para correr.
  output: 'standalone',
  // La imagen del link del club lee sus fuentes y el logo del disco: que viajen con la función publicada.
  outputFileTracingIncludes: { '/[slug]/**': ['./assets/og/**', './public/brand/logo-oscuro.svg'] },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // El link de gestión lleva un token en la URL: que no se filtre por Referer a otros sitios.
      { source: '/:slug/reserva/:token', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ];
  },
};

export default nextConfig;
