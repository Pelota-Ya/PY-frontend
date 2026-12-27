// Espejo de pelota-ya-api/docs/contrato-api.md (sección Público). Actualizar en el mismo PR si cambia la API.

export interface PublicCourt {
  id: string;
  name: string;
  description: string | null;
  sportCode: string;
  slotMinutes: number;
  priceFrom: number | null;
  priceTo: number | null;
}

export interface PublicClub {
  name: string;
  slug: string;
  address: string;
  city: string;
  phone: string | null;
  timezone: string;
  cancellationHours: number;
  bookingWindowDays: number;
  /** Si es false, el jugador elige deporte y horario; la API asigna la cancha y no se le muestra. */
  playersChooseCourt: boolean;
  /** Logo y banner que cargó el club (WebP, la URL no cambia nunca). Null si no los cargó. */
  logoUrl: string | null;
  bannerUrl: string | null;
  /** Fotos del complejo, en el orden que eligió el club (0 a 8). Se ven al tocar el banner. */
  photos: ClubPhoto[];
  /** Hoy en la zona del club, YYYY-MM-DD. */
  today: string;
  sports: { code: string; name: string }[];
  courts: PublicCourt[];
}

export interface ClubPhoto {
  url: string;
  width: number;
  height: number;
}

/** Un club de la landing (GET /public/clubs). */
export interface DirectoryClub {
  name: string;
  slug: string;
  address: string;
  city: string;
  /** `code`: ISO 3166-2:AR sin "AR-". Null si el equipo todavía no la cargó. */
  province: { code: string; name: string } | null;
  timezone: string;
  sports: { code: string; name: string }[];
  /** Hoy en la zona del club, YYYY-MM-DD. */
  today: string;
  /** Hasta 4 libres de hoy; si hoy está completo, el primero de mañana. Vacío si no hay ninguno. */
  slots: { startsAt: string; sportCode: string }[];
  /** De qué día son `slots`: hoy o mañana. */
  slotsDate: string;
}

export interface Slot {
  startsAt: string;
  endsAt: string;
  price: number;
  available: boolean;
  /**
   * null si se puede reservar. taken: ocupado. past: ya empezó. too_soon: libre, pero empieza antes de la
   * anticipación mínima del club (se reserva llamando). Opcional por compatibilidad: sin motivo = ocupado.
   */
  unavailable?: 'taken' | 'past' | 'too_soon' | null;
}

export interface DayAvailability {
  date: string;
  timezone: string;
  courts: { id: string; name: string; sportCode: string; slotMinutes: number; slots: Slot[] }[];
}

export interface PublicBooking {
  code: string | null;
  /** pending_approval: el club pidió aprobar las reservas de números nuevos. Ocupa el horario igual. */
  status: 'confirmed' | 'pending_approval' | 'cancelled' | 'no_show' | 'completed';
  startsAt: string;
  endsAt: string;
  price: number | null;
  customerName: string | null;
  cancellableUntil: string;
  /** Solo si está pendiente: si el club no la aprueba antes de esta hora, se cancela sola. */
  approvalExpiresAt: string | null;
  /** approval_expired: el club no la confirmó a tiempo. */
  cancelReason: 'approval_expired' | null;
  /** Quién la canceló (null si no está cancelada). */
  cancelledBy: 'customer' | 'club' | 'system' | null;
  /** Si el club la aprobó a mano (estaba pendiente). */
  approvedAt: string | null;
  /** Pidió este horario todas las semanas: pendiente, aprobado (ya es turno fijo) o no aprobado por el club. */
  recurringRequest: 'pending' | 'approved' | 'rejected' | null;
  court: { id: string; name: string; sportCode: string; sportName: string };
  club: {
    name: string;
    slug: string;
    address: string;
    phone: string | null;
    timezone: string;
    playersChooseCourt: boolean;
  };
}

export interface CreatedBooking extends PublicBooking {
  manageToken: string;
}
