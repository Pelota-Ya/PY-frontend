import type { PublicBooking } from './public';

/** Cuenta del jugador. Es opcional: se puede reservar sin tener una. */
export interface PlayerAccount {
  /** Vacío si Google no lo mandó: se completa con la primera reserva. */
  name: string;
  email: string;
  /** E.164 (+549…). Null hasta la primera reserva. */
  phone: string | null;
}

/** Un turno de la cuenta. El `id` sirve para cancelarlo: acá no viaja el link secreto de la reserva. */
export interface PlayerBooking extends PublicBooking {
  id: string;
}

export interface PlayerSession {
  player: PlayerAccount | null;
}
