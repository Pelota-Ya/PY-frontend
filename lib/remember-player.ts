// Recuerda nombre y celular del jugador SOLO en su navegador, para autocompletar la próxima reserva.
const KEY = 'cy:player';

export interface RememberedPlayer {
  name: string;
  phone: string;
}

export function loadPlayer(): RememberedPlayer | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RememberedPlayer) : null;
  } catch {
    return null;
  }
}

export function savePlayer(p: RememberedPlayer): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* modo privado o storage bloqueado: no pasa nada */
  }
}

export function forgetPlayer(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
}
