/** Nombres que acepta la API (listas cerradas en pelota-ya-api/src/funnel/core/events.ts). */
export type VisitEventName =
  | 'club_view'
  | 'times_view'
  | 'slot_selected'
  | 'confirm_view'
  | 'confirm_tapped'
  | 'booked'
  | 'sport_changed'
  | 'day_changed'
  | 'court_selected'
  | 'went_back'
  | 'call_tapped'
  | 'whatsapp_tapped'
  | 'directions_tapped'
  | 'no_slots'
  | 'confirm_error'
  // La oferta de cuenta con el turno listo: la vio, tocó "Guardar mis datos" y volvió con la cuenta.
  | 'account_offer_view'
  | 'account_offer_tapped'
  | 'account_ready';

/** Por qué no se pudo confirmar. Nunca lo que escribió la persona. */
export type ConfirmErrorReason =
  'bad_name' | 'bad_phone' | 'slot_taken' | 'court_changed' | 'too_many' | 'captcha' | 'network' | 'timeout' | 'other';

/**
 * El turno que buscaba la persona: día de la semana (0 = domingo) y hora local del club (0–23), nunca la fecha. La API
 * lo guarda solo en `no_slots` (el día), `slot_selected` y un `confirm_error` por `slot_taken`, y borra el de los
 * horarios elegidos si la visita reservó: con el día de la visita alcanzaría para dar con la reserva.
 */
export interface WantedSlot {
  wantedDay: number;
  wantedHour?: number;
}

export interface VisitEvent extends Partial<WantedSlot> {
  seq: number;
  name: VisitEventName;
  detail?: ConfirmErrorReason;
  elapsedSeconds: number;
}

export interface VisitBatch {
  visitId: string;
  device: 'mobile' | 'desktop';
  events: VisitEvent[];
}
