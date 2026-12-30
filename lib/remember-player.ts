// Recuerda nombre y celular del jugador SOLO en su navegador, para autocompletar la próxima reserva.
const KEY = 'cy:player';
// Lo que está escribiendo ahora, sin confirmar. En sessionStorage: se borra al cerrar la pestaña.
const DRAFT_KEY = 'cy:player-draft';

export interface RememberedPlayer {
  name: string;
  phone: string;
  /** Se reservó con estos datos pero no se llegaron a guardar en la cuenta. */
  unsynced?: boolean;
}

export function loadPlayer(): RememberedPlayer | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RememberedPlayer) : null;
  } catch {
    return null;
  }
}

/** Lo que había escrito antes de recargar "Confirmá tu turno". */
export function loadDraft(): RememberedPlayer | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as RememberedPlayer) : null;
  } catch {
    return null;
  }
}

export function saveDraft(p: RememberedPlayer): void {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(p));
  } catch {
    /* modo privado o storage bloqueado: no pasa nada */
  }
}

function forgetDraft(): void {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* idem */
  }
}

/** Después de reservar: lo escrito pasa a ser lo recordado y el borrador ya no hace falta. */
export function savePlayer(p: RememberedPlayer): void {
  forgetDraft();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* modo privado o storage bloqueado: no pasa nada */
  }
}

export function forgetPlayer(): void {
  forgetDraft();
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
}
