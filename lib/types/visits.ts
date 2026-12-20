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

export interface VisitEvent {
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
