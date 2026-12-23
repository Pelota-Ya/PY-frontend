'use client';

import { useEffect, useState } from 'react';

/**
 * Algo a pantalla completa (la galería) que el "Atrás" del celular cierra en vez de salir del club.
 * `show` agrega una entrada al historial con la misma URL en el mismo toque, no en un efecto: en desarrollo React monta
 * dos veces y quedarían entradas de más. Todo cierre pasa por el historial: `hide` vuelve atrás y el `popstate` cierra,
 * igual que el botón del celular.
 */
export function useOverlayHistory() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPop = () => {
      if (!window.history.state?.pyOverlay) setOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);

  return {
    open,
    show: () => {
      window.history.pushState({ ...window.history.state, pyOverlay: true }, '');
      setOpen(true);
    },
    hide: () => {
      if (window.history.state?.pyOverlay) window.history.back();
      else setOpen(false);
    },
  };
}
