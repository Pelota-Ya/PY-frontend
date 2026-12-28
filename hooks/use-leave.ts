'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { usePlayer } from '@/hooks/use-player';

/** Cerrar sesión con su aviso. `onStay`: qué hacer si la pantalla se sigue pudiendo ver sin cuenta. */
export function useLeave(onStay?: () => void) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = usePlayer();
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function leave() {
    setLeaving(true);
    setFailed(false);
    try {
      await logout();
      toast.success('Cerraste sesión.');
      // Turnos y cuenta ya no se pueden ver: sale de esas pantallas. En las demás se queda donde estaba.
      if (pathname === '/mis-turnos' || pathname === '/cuenta') router.replace('/');
      else onStay?.();
    } catch {
      setFailed(true);
      setLeaving(false);
    }
  }
  return { leave, leaving, failed };
}
