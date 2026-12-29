import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed } from 'next/font/google';
import { connection } from 'next/server';
import { Providers } from './providers';
import './globals.css';

const barlow = Barlow({ variable: '--font-barlow', subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const barlowCondensed = Barlow_Condensed({
  variable: '--font-barlow-condensed',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  // La imagen del link en WhatsApp necesita la dirección completa. Sin la variable, Next usa la de Vercel o localhost.
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: 'Pelota Ya · Reservá tu cancha',
  description: 'Reservá tu cancha en segundos, sin registrarte.',
};

export const viewport: Viewport = {
  themeColor: '#0f7a3d',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Todas las páginas se arman por visita: una estática no tendría el nonce de la CSP y el navegador frenaría sus scripts.
  await connection();
  return (
    <html lang="es-AR" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
