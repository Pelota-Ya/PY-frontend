'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui-pasto';

/**
 * Error inesperado en cualquier pantalla del jugador (no los errores conocidos de la API, que cada pantalla muestra).
 * Casi siempre es la conexión del celular: se ofrece reintentar sin perder la URL (día y horario elegidos).
 */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 p-6">
      <h1 className="text-4xl font-bold">Algo salió mal</h1>
      <p className="text-muted-foreground">
        No pudimos cargar esta pantalla. Revisá tu conexión y probá de nuevo. Si sigue sin andar, escribile al club.
      </p>
      <Button onClick={reset}>Probá de nuevo</Button>
      <ButtonLink href="/" variant="ghost">
        Ir a Cancha Ya
      </ButtonLink>
    </main>
  );
}
