// Cloudflare Turnstile (captcha invisible) por fuera de React: el script y la verificación adelantada.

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
export const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Cloudflare acepta un token hasta 5 minutos después: se deja uno para confirmar y que llegue. */
const TOKEN_MS = 4 * 60_000;

let scriptPromise: Promise<void> | null = null;
export function loadTurnstile(): Promise<void> {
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

interface EarlyToken {
  token: string;
  /** Cuándo deja de servir (ms). */
  until: number;
}
/** La verificación adelantada, en curso o lista. null: no hay, o no salió. */
let early: Promise<EarlyToken | null> | null = null;

/**
 * Verifica desde la grilla, al elegir el horario: con señal mala tarda unos segundos y, hecho recién en el formulario,
 * el botón de confirmar quedaba en "Verificando…". Vive en el body para que pasar de pantalla no lo corte. Si falla o
 * Cloudflare quiere que la persona haga algo, no pasa nada: lo resuelve el formulario, donde se ve.
 */
export function verifyEarly() {
  if (!SITE_KEY || early) return;
  const run = runHidden(SITE_KEY);
  early = run;
  void run.then((r) => {
    const discard = () => {
      if (early === run) early = null;
    };
    if (r) setTimeout(discard, r.until - Date.now());
    else discard();
  });
}

/** La verificación adelantada, si hay. No la gasta: para eso, `spendEarly`. */
export const earlyToken = () => early;

/** Cada token sirve para una sola reserva. */
export function spendEarly() {
  early = null;
}

async function runHidden(sitekey: string): Promise<EarlyToken | null> {
  const box = Object.assign(document.createElement('div'), { inert: true });
  box.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden';
  document.body.appendChild(box);
  let id: string | undefined;
  try {
    await loadTurnstile();
    const token = await new Promise<string | null>((resolve) => {
      id = window.turnstile?.render(box, {
        sitekey,
        appearance: 'interaction-only',
        callback: resolve,
        'error-callback': () => resolve(null),
        'before-interactive-callback': () => resolve(null),
      });
      if (!id) resolve(null);
    });
    return token ? { token, until: Date.now() + TOKEN_MS } : null;
  } catch {
    return null;
  } finally {
    if (id) window.turnstile?.remove(id);
    box.remove();
  }
}
