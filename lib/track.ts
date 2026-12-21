// Métricas anónimas: en qué paso se van los que no terminan de reservar. El identificador es al azar, vive en la
// pestaña y NUNCA viaja con la reserva (uniría el recorrido con un nombre y un celular). Nada de acá puede molestar al
// jugador: todo error se traga.
import { ApiError } from '@/lib/api-client';
import { visitsService } from '@/lib/services/public.service';
import { localDate, localHour, weekdayOf } from '@/lib/format';
import type { ConfirmErrorReason, VisitBatch, VisitEvent, VisitEventName, WantedSlot } from '@/lib/types/visits';

const SEND_EVERY_MS = 5_000;
/** Una pestaña que quedó abierta y se retoma más tarde es otra visita. */
const NEW_VISIT_AFTER_MS = 4 * 3600_000;
/** Topes de la API. */
const MAX_EVENTS = 20;
const MAX_SEQ = 200;
const MAX_SECONDS = 86_400;

const VIEWS: VisitEventName[] = [
  'club_view',
  'times_view',
  'confirm_view',
  'no_slots',
  'account_offer_view',
  'account_ready',
];

interface Visit {
  id: string;
  startedAt: number;
  lastAt: number;
  /** Orden del próximo evento. */
  seq: number;
  last: VisitEventName | null;
}

const memory = new Map<string, Visit>();
/** Lo que falta mandar, por visita: un envío es de un solo club. */
const pending = new Map<string, { slug: string; events: VisitEvent[] }>();
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

const keyOf = (slug: string) => `py:visit:${slug}`;

function loadVisit(slug: string): Visit | null {
  try {
    // Primero la pestaña: al volver con "atrás", la memoria de esa página puede tener un orden ya usado.
    // shortcut: "Duplicar pestaña" copia la visita y sus eventos se pisan; separarlas si se vuelve común.
    const raw = window.sessionStorage.getItem(keyOf(slug));
    if (raw) return JSON.parse(raw) as Visit;
  } catch {
    /* storage bloqueado: sirve la memoria */
  }
  return memory.get(slug) ?? null;
}

function saveVisit(slug: string, visit: Visit): void {
  memory.set(slug, visit);
  try {
    window.sessionStorage.setItem(keyOf(slug), JSON.stringify(visit));
  } catch {
    /* storage bloqueado: queda en memoria mientras no se recargue la página */
  }
}

/** El turno que se buscaba, sin la fecha: día de la semana y hora en la zona del club. */
export const wantedSlot = (startsAt: string, timezone: string): WantedSlot => ({
  wantedDay: weekdayOf(localDate(startsAt, timezone)),
  wantedHour: localHour(startsAt, timezone),
});

/** El día que estaba lleno (fecha local del club, YYYY-MM-DD), sin la fecha: solo el día de la semana. */
export const wantedDay = (date: string): WantedSlot => ({ wantedDay: weekdayOf(date) });

/**
 * Anota un toque o una pantalla. Se manda en tandas, cada pocos segundos y al salir. `wanted`: el turno que buscaba,
 * solo en los eventos que la API usa para la demanda no atendida (ver WantedSlot).
 */
export function track(slug: string, name: VisitEventName, detail?: ConfirmErrorReason, wanted?: WantedSlot): void {
  try {
    const now = Date.now();
    const saved = loadVisit(slug);
    const visit: Visit =
      saved && now - saved.lastAt < NEW_VISIT_AFTER_MS
        ? { ...saved }
        : { id: crypto.randomUUID(), startedAt: now, lastAt: now, seq: 0, last: null };
    // La misma pantalla dos veces seguidas es una recarga o un re-render, no algo que hizo la persona.
    if (visit.last === name && VIEWS.includes(name)) return;
    if (visit.seq > MAX_SEQ) return;

    const elapsedSeconds = Math.min(Math.max(Math.round((now - visit.startedAt) / 1000), 0), MAX_SECONDS);
    const queue = pending.get(visit.id) ?? { slug, events: [] };
    queue.events.push({ seq: visit.seq, name, ...(detail ? { detail } : {}), ...wanted, elapsedSeconds });
    pending.set(visit.id, queue);
    saveVisit(slug, { ...visit, lastAt: now, seq: visit.seq + 1, last: name });

    listen();
    timer ??= setTimeout(flush, SEND_EVERY_MS);
  } catch {
    /* medir nunca rompe la reserva */
  }
}

function listen(): void {
  if (listening) return;
  listening = true;
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  window.addEventListener('pagehide', () => flush());
}

function flush(): Promise<void>[] {
  if (timer) clearTimeout(timer);
  timer = null;
  const batches = [...pending];
  pending.clear();
  const sends: Promise<void>[] = [];
  for (const [visitId, { slug, events }] of batches)
    for (let i = 0; i < events.length; i += MAX_EVENTS)
      sends.push(send(slug, visitId, events.slice(i, i + MAX_EVENTS)));
  return sends;
}

/**
 * Manda lo pendiente y espera a que salga, hasta `maxMs`. Para antes de cambiar de página a propósito: el envío al
 * cerrar la página (`keepalive`) no siempre llega cuando la API está en otro dominio, porque necesita un preflight.
 */
export async function flushBeforeLeaving(maxMs = 800): Promise<void> {
  try {
    await Promise.race([Promise.allSettled(flush()), new Promise((resolve) => setTimeout(resolve, maxMs))]);
  } catch {
    /* medir nunca frena a la persona */
  }
}

async function send(slug: string, visitId: string, events: VisitEvent[]): Promise<void> {
  try {
    await visitsService.record(slug, { visitId, device: device(), events });
  } catch (e) {
    // Sin señal: salen con la próxima tanda. La API no cuenta dos veces el mismo evento.
    if (!(e instanceof ApiError) || e.status !== 0) return;
    pending.set(visitId, { slug, events: [...events, ...(pending.get(visitId)?.events ?? [])] });
  }
}

/** Celular o tablet: lo que se usa con el dedo. */
const device = (): VisitBatch['device'] => (window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop');

const REASONS: Record<string, ConfirmErrorReason> = {
  BAD_PHONE: 'bad_phone',
  SLOT_TAKEN: 'slot_taken',
  TOO_MANY_BOOKINGS: 'too_many',
  CAPTCHA_FAILED: 'captcha',
  NETWORK: 'network',
  TIMEOUT: 'timeout',
};

/** El motivo que se anota cuando la API no toma la reserva. */
export const reasonOf = (err: unknown): ConfirmErrorReason => (err instanceof ApiError && REASONS[err.code]) || 'other';
