// Espejo de cancha-ya-api/docs/contrato-api.md (sección Público). Actualizar en el mismo PR si cambia la API.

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
  /** Hoy en la zona del club, YYYY-MM-DD. */
  today: string;
  sports: { code: string; name: string }[];
  courts: PublicCourt[];
}

export interface Slot {
  startsAt: string;
  endsAt: string;
  price: number;
  available: boolean;
}

export interface DayAvailability {
  date: string;
  timezone: string;
  courts: { id: string; name: string; sportCode: string; slotMinutes: number; slots: Slot[] }[];
}

export interface PublicBooking {
  code: string | null;
  status: 'confirmed' | 'cancelled' | 'no_show' | 'completed';
  startsAt: string;
  endsAt: string;
  price: number | null;
  customerName: string | null;
  cancellableUntil: string;
  court: { id: string; name: string; sportCode: string };
  club: { name: string; slug: string; address: string; phone: string | null; timezone: string };
}

export interface CreatedBooking extends PublicBooking {
  manageToken: string;
}
