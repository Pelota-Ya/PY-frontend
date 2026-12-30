'use client';

import { useEffect, useRef, useState } from 'react';
import { usePlayer } from '@/hooks/use-player';
import {
  forgetPlayer,
  loadDraft,
  loadPlayer,
  type RememberedPlayer,
  saveDraft,
  savePlayer,
} from '@/lib/remember-player';
import { playerService } from '@/lib/services/player.service';

/**
 * Nombre y celular con los que se reserva: los de la cuenta, los recordados en el navegador o lo que escribe la persona.
 * `busy`: ya tocó «Confirmar turno». Desde ahí los datos no cambian: se reserva con lo que estaba viendo.
 */
export function useBookingPlayer(busy: boolean) {
  const { player, isFirstLoad, setSession } = usePlayer();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [remembered, setRemembered] = useState(false);
  // Tocó «Cambiar mis datos» o escribió: los campos quedan a la vista aunque coincidan con la cuenta.
  const [editing, setEditing] = useState(false);
  // Lo último que se completó solo: si el campo tiene otra cosa, la escribió la persona y no se pisa.
  const filled = useRef<RememberedPlayer | null>(null);
  const accountPhone = player?.phone?.replace(/^\+549/, '') ?? '';

  useEffect(() => {
    const saved = loadPlayer();
    filled.current = saved;
    if (saved) {
      setName(saved.name);
      setPhone(saved.phone);
      setRemembered(true);
    }
    // Va después y no toca `filled`: lo que escribió antes de recargar le gana a lo recordado y a la cuenta.
    const draft = loadDraft();
    if (draft) {
      setName(draft.name);
      setPhone(draft.phone);
    }
  }, []);
  // La cuenta le gana a lo recordado (puede ser viejo), salvo que sea un cambio que no se llegó a guardar en ella.
  useEffect(() => {
    const last = filled.current;
    if (!player || busy || last?.unsynced) return;
    setName((n) => (!n || n === last?.name ? player.name || n : n));
    setPhone((n) => (!n || n === last?.phone ? accountPhone || n : n));
    filled.current = { name: player.name, phone: accountPhone };
  }, [player, accountPhone, busy]);

  const matchesAccount = !!player && !editing && name === player.name && phone === accountPhone;

  return {
    name,
    phone,
    player,
    remembered,
    editing,
    matchesAccount,
    isLoading: isFirstLoad,
    edit: () => setEditing(true),
    changeName: (value: string) => {
      setEditing(true);
      setName(value);
      saveDraft({ name: value, phone });
    },
    changePhone: (value: string) => {
      setEditing(true);
      setPhone(value);
      saveDraft({ name, phone: value });
    },
    /** Después de reservar: recuerda los datos y, si cambiaron, los guarda en la cuenta. */
    remember: () => {
      const unsynced = !!player && !matchesAccount;
      savePlayer({ name, phone, unsynced });
      if (!unsynced) return;
      // El turno ya está: si esto falla, la marca `unsynced` hace que se reintente en la próxima reserva.
      void playerService
        .update({ name: name.trim(), phone })
        .then((session) => setSession(session))
        .catch(() => {});
    },
    clear: () => {
      forgetPlayer();
      filled.current = null;
      setName('');
      setPhone('');
      setRemembered(false);
      setEditing(false);
    },
  };
}
