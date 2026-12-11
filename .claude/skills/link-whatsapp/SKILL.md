---
name: link-whatsapp
description: Optimiza cómo se ve y se comparte el link del club en WhatsApp e Instagram (metadata Open Graph, imagen de preview dinámica, títulos, SEO local) en pelota-ya-frontend. Usar al tocar generateMetadata, opengraph-image, la página /[slug], o cuando "el link no muestra la foto" en WhatsApp.
---

# Link del club en WhatsApp

El link es el canal de entrada principal. Una preview linda ("Club Los Aromos · Reservá tu cancha de pádel y fútbol 5") aumenta los toques.

## Metadata por club (`app/[slug]/(perfil)/page.tsx`)
```ts
export async function generateMetadata({ params }): Promise<Metadata> {
  const club = await clubsService.getPublic(params.slug);
  const sports = club.sports.map(s => s.name).join(', ');
  return {
    title: `${club.name} · Reservá tu cancha`,
    description: `Reservá ${sports} en ${club.name}, ${club.city}. Elegí día y horario en segundos, sin registrarte.`,
    openGraph: { type: 'website', locale: 'es_AR', siteName: 'Pelota Ya', url: `https://pelotaya.com.ar/${club.slug}` },
    alternates: { canonical: `/${club.slug}` },
  };
}
```

## Imagen de preview (`app/[slug]/(perfil)/opengraph-image.tsx`)
Hecha (2026-12-11): fondo Noche con líneas de cancha, nombre del club, deportes en lima, localidad y logo; sin fotos (~50 KB). Lo que hay que saber:
- Va en el **mismo segmento que la página** (`(perfil)`): si está más arriba, el `openGraph` de `generateMetadata` la pisa y el link sale sin imagen.
- Lee las fuentes (`assets/og`, Barlow OFL) y el logo del disco con rutas literales, y `outputFileTracingIncludes` en `next.config.ts` hace que viajen con la función publicada. Fuente nueva → sumarla ahí.
- Next 15 manda la metadata por streaming a los navegadores, pero a los bots (WhatsApp, Facebook) en el `<head>`. Para mirarla con `curl`, usar `-A "WhatsApp/2.23.20.0 A"`.
- La cubre `e2e/link.spec.ts` (og:title, og:image que responde PNG de menos de 300 KB).

Diseño original:
- 1200×630, generada con `ImageResponse`: logo/inicial del club, nombre grande, deportes con íconos, "Reservá online" y la marca Pelota Ya chica.
- Colores del design system. Texto legible en miniatura (WhatsApp la muestra chica).
- WhatsApp cachea previews: para probar cambios, usar un query param distinto (`?v=2`).

## Datos estructurados
JSON-LD `SportsActivityLocation` con nombre, dirección, geo y horarios → ayuda al SEO local ("canchas de pádel en <pueblo>").

## Checklist
- [ ] Preview correcta en WhatsApp (Android y iOS), Instagram DM y Facebook (Sharing Debugger).
- [ ] Título < 60 caracteres, descripción < 155.
- [ ] Club inexistente → 404 con `noindex` y link a Pelota Ya.
- [ ] Sin datos personales en metadata.
