'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/**
 * La selección vive en la URL (?deporte=&fecha=&hora=&cancha=): se puede compartir,
 * "atrás" funciona y recargar no pierde nada.
 */
export function useBookingParams() {
  const params = useSearchParams();
  const pathname = usePathname();

  const set = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null) next.delete(k);
        else next.set(k, v);
      }
      // Historial nativo, no router.replace: no le pide nada al server, así el toque responde al instante y sin
      // señal no se cae la página (Next mantiene useSearchParams al día con replaceState).
      window.history.replaceState(null, '', `${pathname}?${next}`);
    },
    [params, pathname],
  );

  return {
    sport: params.get('deporte'),
    date: params.get('fecha'),
    time: params.get('hora'),
    court: params.get('cancha'),
    query: params.toString(),
    set,
  };
}
