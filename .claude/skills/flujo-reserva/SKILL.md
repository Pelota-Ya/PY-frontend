---
name: flujo-reserva
description: Diseña e implementa el flujo de reserva del jugador en pelota-ya-frontend (perfil del club → día → horario → datos → confirmación → gestión/cancelación) optimizado para mobile, sin cuenta y con manejo de horarios tomados. Usar al tocar cualquier pantalla de /[slug], la grilla de horarios, el formulario de datos o la página de confirmación.
---

# Flujo de reserva del jugador

## Principios
1. **≤ 5 toques**: Reservar → día → horario → (datos autocompletados) → Confirmar.
2. **La cuenta es opcional.** Nombre + teléfono alcanzan para reservar. Entrar con Google o email (`/login`) evita cargarlos: con la cuenta completa se reserva con sus datos, sin formulario ("Cambiar mis datos" lo muestra). El celular se pide una vez, en la primera reserva.
3. **Precio, duración y política visibles antes de confirmar.**
4. **Nunca perder la selección:** estado en la URL; volver atrás no resetea.
5. **El horario tomado es un caso esperable** (409): mensaje amable + grilla actualizada + sugerencia.

## Pasos y componentes
| Paso | Componente | Notas |
|---|---|---|
| Perfil | `ClubHeader`, `SportChips`, `CourtList`, CTA fijo abajo | Si el club tiene un solo deporte, saltar la elección. |
| Día | `DayStrip` (scroll horizontal 14 días, hoy marcado) | Días sin disponibilidad atenuados pero tocables (muestran "sin turnos"). |
| Horario | `SlotGrid` agrupado por mañana/tarde/noche | Botones ≥ 44px, precio en cada slot o encabezado si es uniforme. Ocupados: texto "Ocupado", no solo color. |
| Cancha | `CourtPicker` solo si hay > 1 libre en ese horario | Default: "Cualquier cancha" (asigna la primera libre). |
| Datos | `BookingForm` en sheet inferior | Teléfono con `inputmode="tel"`, máscara suave, validación con libphonenumber (AR por defecto). Autocompletar desde `localStorage`. |
| Confirmar | Resumen + "Reservar" | Botón con estado de carga; deshabilitar doble envío. |
| Listo | `/[slug]/reserva/[token]` | Check grande, datos del turno, "Agendar" (.ics), "Compartir por WhatsApp", "Cómo llegar", "Cancelar turno". Acá se ofrece la cuenta (`AccountOffer`), nunca antes de confirmar: solo a quien acaba de reservar en ese navegador y no tiene sesión. El celular recién usado queda en la cuenta si no tenía uno; si ya tenía, no se pisa (puede ser prestado) y la pantalla dice cuál quedó. |

## Estados obligatorios
- Cargando: skeleton de la grilla con la misma forma.
- Día sin turnos: "No quedan turnos el martes. El miércoles hay 6 libres →" (link al próximo día con disponibilidad).
- Club sin canchas activas: mensaje + botón WhatsApp del club.
- Sin conexión: banner + reintentar; no perder datos cargados.
- 409: toast "Ese horario se acaba de ocupar" + refrescar + resaltar alternativas cercanas.

## Compartir y agendar
- WhatsApp: `https://wa.me/?text=` con "Reservé Cancha 2 en Club Los Aromos · mar 2/12 21:00 · <link>".
- Calendario: generar `.ics` en el cliente con la zona del club.

## Medición
Eventos mínimos (sin datos personales): `view_club`, `select_day`, `select_slot`, `submit_booking`, `booking_success`, `slot_taken`. Sirven para mostrarle al club cuánto se usa.

## Tests
E2E del flujo completo y del 409 (skill `e2e-playwright`). Unit de `SlotGrid` (agrupación, estados) y del formulario (teléfonos válidos/ inválidos AR).
