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

## Imagen de preview (`app/[slug]/opengraph-image.tsx`)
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
