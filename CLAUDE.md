# CLAUDE.md — pelota-ya-frontend

Web pública del **jugador**. Es lo que se abre cuando el club responde por WhatsApp "Reservá acá: pelotaya.com.ar/club-los-aromos". Leer también el `CLAUDE.md` de la raíz.

> Boilerplate del MVP creado el 2026-11-30 con el diseño **Pasto** (pelota-ya-diseno/design-system): perfil del club, elegir día y horario, confirmar, reserva confirmada con agendar / compartir / cancelar. Imagen del link por club en `app/[slug]/(perfil)/opengraph-image.tsx` (skill `/link-whatsapp`). Pendiente: PWA (manifest, service worker).

**Comandos:** `npm run dev` (http://localhost:3000, necesita la API en 3001) · `npm run lint && npm run typecheck && npm test && npm run build` · `npm run e2e` (Playwright contra la API real, tamaño celular; skill `e2e-playwright`). Componentes base del diseño en `components/ui-pasto.tsx`; formatos (precio, hora en zona del club, agrupar horarios) en `lib/format.ts` con tests.

## Objetivo de UX

De tocar el link a tener el turno confirmado en **menos de 30 segundos y ≤ 5 toques**, desde un celular, con una mano, sin que haga falta crear una cuenta.

## Stack

Next.js 15.5 (App Router, webpack: Turbopack rompe con Tailwind 4.3) + React 19 + TypeScript estricto · Tailwind 4 con tokens Pasto + componentes propios (`ui-pasto.tsx`, cva) · TanStack Query · Barlow / Barlow Condensed (next/font) · Vitest. Node 24.

## Rutas (MVP)

```
/[slug]                          El link del club: banner y, en la misma pantalla, deporte → día → aviso del día ("hoy quedan N libres", "hoy estamos cerrados") → horario → (cancha)
/[slug]/reservar                 Solo redirige a /[slug] con la misma selección (links viejos)
/[slug]/reservar/confirmar       Nombre + teléfono + resumen + política de cancelación
/[slug]/reserva/[token]          Confirmación / gestión: ver, agendar, compartir, cancelar
/login?volver=…                  Cuenta opcional del jugador: Google o email. Vuelve al turno elegido
/mis-turnos                     Turnos de la cuenta, de todos los clubes: verlos y cancelarlos (`components/account/my-bookings.tsx`)
/cuenta                          Datos de la cuenta: verlos, corregir nombre y celular, cerrar sesión (`components/account/account-page.tsx`)
/privacidad · /terminos          Política de privacidad y términos (`components/legal/`). Si se guarda un dato nuevo del jugador o cambia quién lo ve, actualizar el texto y la fecha
/                                Landing: buscador de clubes (piloto y activos, orden aleatorio) + "Cómo funciona" para clubes
```

El estado de la selección (día, horario, cancha) vive en la **URL** (`?fecha=2026-12-02&hora=21:00&cancha=…`): se puede compartir, volver atrás funciona y un refresh no pierde nada.

**Futuro (no construir aún):** `/buscar` (quiero jugar fútbol 5 el martes a las 19, mapa de clubes cercanos).

## Reglas específicas

- Página del club renderizada en el server con metadata Open Graph (preview linda en WhatsApp). Skill `/link-whatsapp`.
- Reservar **nunca** exige cuenta: es opcional, autocompleta nombre y celular (`hooks/use-player.ts`) y junta los turnos en `/mis-turnos`. Un turno queda en la cuenta cuando quien acaba de reservar (`nueva=1`) tiene la sesión abierta o entra desde ahí; nunca se buscan turnos por celular, porque nadie verifica el número. El registro se ofrece **después** de reservar (`components/account/account-offer.tsx`); al confirmar hay solo un link discreto. El script de Google se carga únicamente en `/login`. Los pedidos de cuenta pasan por `app/api/player/[action]` (no directo a la API), para que Safari no borre la sesión a los 7 días. Datos del jugador (nombre/teléfono) se recuerdan en `localStorage` **solo** para autocompletar la próxima vez, con opción "No soy yo".
- La CSP vive en `middleware.ts`. Si la web empieza a usar un sitio externo nuevo (script, iframe o pedido), sumarlo ahí o el navegador lo frena. Lo prueba `e2e/csp.spec.ts`.
- Mostrar siempre precio y duración antes de confirmar.
- 409 `SLOT_TAKEN` es un caso normal, no un error raro: refrescar la grilla y sugerir el horario libre más cercano.

## Skills de este repo

`/flujo-reserva` · `/pwa` · `/link-whatsapp`. Compartidas en la raíz: `ui-shadcn`, `nextjs-buenas-practicas`, `cliente-api`, `e2e-playwright`, `dominio-reservas`.
