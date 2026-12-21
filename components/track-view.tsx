'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';
import type { ConfirmErrorReason, VisitEventName, WantedSlot } from '@/lib/types/visits';

interface TrackViewProps {
  slug: string;
  name: VisitEventName;
  detail?: ConfirmErrorReason;
  /** El turno que se buscaba (día de la semana y hora), en `no_slots` y en un turno que se ocupó. */
  wanted?: WantedSlot;
}

/** Anota que se mostró una pantalla (o un aviso). No dibuja nada. */
export function TrackView({ slug, name, detail, wanted }: TrackViewProps) {
  const day = wanted?.wantedDay;
  const hour = wanted?.wantedHour;
  // Por valor y no por objeto: un objeto nuevo en cada render volvería a anotar la pantalla.
  useEffect(
    () => track(slug, name, detail, day === undefined ? undefined : { wantedDay: day, wantedHour: hour }),
    [slug, name, detail, day, hour],
  );
  return null;
}
