'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui-pasto';

/**
 * Error inesperado al dibujar una pantalla del jugador (los errores conocidos de la API los muestra cada pantalla).
 * "Probá de nuevo" recarga la página: `reset()` solo redibuja con los mismos datos guardados que fallaron. Recargar
 * conserva la URL (día y horario elegidos) y también sirve si no bajó una parte de la app con mala señal.
 */
export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-4xl font-bold">Algo salió mal</h1>
      <p className="text-muted-foreground">No pudimos cargar esta pantalla. Revisá tu conexión y probá de nuevo.</p>
      <Button onClick={() => window.location.reload()}>Probá de nuevo</Button>
      <ButtonLink href="/" variant="ghost">
        Ir a Cancha Ya
      </ButtonLink>
    </main>
  );
}
