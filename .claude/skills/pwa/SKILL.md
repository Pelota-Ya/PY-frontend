---
name: pwa
description: Configura y mantiene la PWA de cancha-ya-frontend (manifest, íconos, service worker, instalación en pantalla de inicio, modo offline básico y notificaciones push). Usar al tocar app/manifest, el service worker, íconos, el prompt de instalación o push notifications.
---

# PWA

Objetivo: que el jugador habitual pueda "instalar" Cancha Ya o el club favorito en la pantalla de inicio y que se sienta como una app, sin pasar por las tiendas. Consultar la doc vigente de Next.js para PWA con `context7`.

## Manifest (`app/manifest.ts`)
- `name: 'Cancha Ya'`, `short_name: 'Cancha Ya'`, `display: 'standalone'`, `start_url: '/?source=pwa'`, `lang: 'es-AR'`.
- `theme_color` y `background_color` desde los tokens del design system.
- Íconos 192, 512 y `maskable` 512 (con zona segura). Apple: `apple-touch-icon` 180.
- Opcional por club: `/[slug]` puede exponer su propio manifest para instalar "Club Los Aromos" directo.

## Service worker
- Estrategia: **network-first** para la API de disponibilidad (nunca mostrar disponibilidad vieja como si fuera actual), **stale-while-revalidate** para assets estáticos y perfil del club.
- Offline: página `/offline` amable; la última reserva del jugador (guardada local) se puede ver sin conexión.
- Versionar el SW y limpiar cachés viejas en `activate`.

## Instalación
- No mostrar el prompt de instalación en la primera visita. Ofrecerlo **después de una reserva exitosa** ("¿Querés tener Cancha Ya a mano para la próxima?").
- iOS no tiene `beforeinstallprompt`: mostrar instrucciones (Compartir → Agregar a inicio) solo en Safari iOS.

## Push (después del MVP)
- Pedir permiso solo con contexto ("¿Te avisamos 2 horas antes del partido?"), nunca al cargar.
- Recordatorio del turno y aviso si el club cancela. VAPID keys por env.

## Verificar
Lighthouse PWA/Performance en mobile, instalar en Android (Chrome) y iOS (Safari ≥ 16.4), probar modo avión.
