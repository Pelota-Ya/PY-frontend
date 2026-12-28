'use client';

import { useEffect, useRef, useState } from 'react';

const openIds = (): string[] => {
  const ids = window.history.state?.pyOverlay;
  return Array.isArray(ids) ? ids : [];
};

/**
 * Algo a pantalla completa (la galería) que el "Atrás" del celular cierra en vez de salir del club.
 * `show` agrega una entrada al historial con la misma URL en el mismo toque, no en un efecto: en desarrollo React monta
 * dos veces y quedarían entradas de más. Todo cierre pasa por el historial: `hide` vuelve atrás y el `popstate` cierra,
 * igual que el botón del celular. Cada apertura tiene su id: puede haber otra abajo, o una que quedó de antes de recargar.
 */
export function useOverlayHistory() {
  const [open, setOpen] = useState(false);
  const id = useRef('');

  useEffect(() => {
    if (!open) return;
    const onPop = () => {
      if (!openIds().includes(id.current)) setOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);

  return {
    open,
    show: () => {
      id.current = Math.random().toString(36).slice(2);
      window.history.pushState({ ...window.history.state, pyOverlay: [...openIds(), id.current] }, '');
      setOpen(true);
    },
    hide: () => {
      if (openIds().at(-1) === id.current) window.history.back();
      else setOpen(false);
    },
  };
}
