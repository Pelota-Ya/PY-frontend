import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { clubsService } from '@/lib/services/public.service';

/**
 * Imagen del link del club al compartirlo (WhatsApp, Instagram, Facebook): nombre, deportes y localidad.
 * Sin fotos: WhatsApp no muestra imágenes pesadas, y así queda en unos 50 KB. El dominio no va: WhatsApp ya lo muestra.
 * Fuentes Barlow (OFL) en assets/og. Un club suspendido o que no existe usa la imagen de la marca sola.
 */
export const alt = 'Reservá tu cancha online en Pelota Ya';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

const NOCHE = '#0B1F14';
const PELOTA = '#C6F135';
const CANCHA = '#0F7A3D';

/** El nombre tiene que leerse en la miniatura de WhatsApp: más chico solo si es largo. */
const nameSize = (name: string) => (name.length <= 16 ? 132 : name.length <= 26 ? 104 : name.length <= 40 ? 80 : 64);

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Rutas literales: así Next incluye los archivos en la función que se publica.
  const [club, condensed, semibold, logo] = await Promise.all([
    clubsService.get(slug).catch(() => null),
    readFile(join(process.cwd(), 'assets/og/BarlowCondensed-Bold.ttf')),
    readFile(join(process.cwd(), 'assets/og/Barlow-SemiBold.ttf')),
    readFile(join(process.cwd(), 'public/brand/logo-oscuro.svg')),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background: NOCHE,
        color: '#fff',
        fontFamily: 'Barlow',
        position: 'relative',
      }}
    >
      {/* Líneas de cancha de fondo, apenas visibles. */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          right: -300,
          width: 520,
          height: 550,
          border: `6px solid ${CANCHA}`,
          borderRadius: 24,
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 205,
          right: -40,
          width: 220,
          height: 220,
          border: `6px solid ${CANCHA}`,
          borderRadius: 999,
          display: 'flex',
        }}
      />

      {club ? (
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 900 }}>
          <div style={{ display: 'flex', fontSize: 34, color: PELOTA }}>Reservá tu turno online</div>
          <div
            style={{
              display: 'flex',
              marginTop: 12,
              fontFamily: 'Barlow Condensed',
              fontSize: nameSize(club.name),
              lineHeight: 0.95,
              textTransform: 'uppercase',
            }}
          >
            {club.name}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 28 }}>
            {club.sports.slice(0, 4).map((s) => (
              <div
                key={s.code}
                style={{
                  display: 'flex',
                  padding: '8px 22px',
                  borderRadius: 999,
                  background: PELOTA,
                  color: NOCHE,
                  fontSize: 32,
                }}
              >
                {s.name}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', marginTop: 22, fontSize: 30, color: '#cfe3d6' }}>{club.city}</div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            fontFamily: 'Barlow Condensed',
            fontSize: 120,
            lineHeight: 0.95,
            textTransform: 'uppercase',
            maxWidth: 800,
          }}
        >
          Reservá tu cancha online
        </div>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse no usa next/image */}
      <img src={logoSrc} alt="" width={300} height={69} />
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Barlow Condensed', data: condensed, weight: 700, style: 'normal' },
        { name: 'Barlow', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  );
}
