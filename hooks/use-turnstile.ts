'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** API global que inyecta el script de Cloudflare Turnstile. */
interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export type TurnstileStatus = 'loading' | 'ready' | 'error';

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = Object.assign(document.createElement('script'), { src: SCRIPT_SRC, async: true, defer: true });
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * Captcha invisible de Cloudflare Turnstile. El jugador no ve nada salvo que Cloudflare dude ("interaction-only").
 * `containerRef` es un callback ref: el widget se dibuja cuando el contenedor aparece en pantalla (el formulario
 * se muestra recién cuando cargaron los datos). Cada token sirve para UNA reserva: después de cada intento, `reset()`.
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
    setStatus('loading');
    loadScript()
      .then(() => {
        if (cancelled || !window.turnstile) return;
        widgetId.current = window.turnstile.render(el, {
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
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
      // El token era de ese widget: si vence ya no llega el aviso, así que no se reusa.
      setToken(null);
    };
  }, [el, attempt]);

  const reset = useCallback(() => {
    setToken(null);
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, []);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { containerRef: setEl, token, status, reset, retry, available: Boolean(SITE_KEY) };
}
