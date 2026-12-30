'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { earlyToken, loadTurnstile, SITE_KEY, spendEarly } from '@/lib/turnstile';

export type TurnstileStatus = 'loading' | 'ready' | 'error';

/**
 * Captcha invisible de Cloudflare Turnstile. El jugador no ve nada salvo que Cloudflare dude ("interaction-only").
 * `containerRef` es un callback ref: el widget se dibuja cuando el contenedor aparece en pantalla (el formulario
 * se muestra recién cuando cargaron los datos). Si ya se verificó al elegir el horario (`verifyEarly`), se usa ese token
 * y no hace falta widget. Cada token sirve para UNA reserva: después de cada intento, `reset()`.
 */
export function useTurnstile() {
  const widgetId = useRef<string | null>(null);
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<TurnstileStatus>(SITE_KEY ? 'loading' : 'error');
  /** Cambia para volver a montar el widget ("Reintentar" después de un error). */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!SITE_KEY || !el) return;
    let cancelled = false;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    setStatus('loading');

    async function start(container: HTMLDivElement) {
      const early = await earlyToken();
      if (cancelled) return;
      spendEarly();
      if (early && early.until > Date.now()) {
        setToken(early.token);
        setStatus('ready');
        // Sin widget nadie avisa que venció: se pide otro.
        expiry = setTimeout(() => setAttempt((n) => n + 1), early.until - Date.now());
        return;
      }
      await loadTurnstile();
      if (cancelled || !window.turnstile) return;
      widgetId.current = window.turnstile.render(container, {
        sitekey: SITE_KEY,
        appearance: 'interaction-only',
        language: 'es',
        'refresh-expired': 'auto',
        callback: (t: string) => {
          setToken(t);
          setStatus('ready');
        },
        'expired-callback': () => setToken(null),
        'error-callback': () => setStatus('error'),
      });
    }
    start(el).catch(() => !cancelled && setStatus('error'));

    return () => {
      cancelled = true;
      clearTimeout(expiry);
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
      // El token era de ese widget: si vence ya no llega el aviso, así que no se reusa.
      setToken(null);
    };
  }, [el, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const reset = useCallback(() => {
    setToken(null);
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    else retry(); // El token usado era el adelantado: ahora sí hace falta el widget.
  }, [retry]);

  return { containerRef: setEl, token, status, reset, retry, available: Boolean(SITE_KEY) };
}
