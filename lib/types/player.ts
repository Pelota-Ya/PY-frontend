/** Cuenta del jugador. Es opcional: se puede reservar sin tener una. */
export interface PlayerAccount {
  /** Vacío si Google no lo mandó: se completa con la primera reserva. */
  name: string;
  email: string;
  /** E.164 (+549…). Null hasta la primera reserva. */
  phone: string | null;
}

export interface PlayerSession {
  player: PlayerAccount | null;
}
