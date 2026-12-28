import { Button } from '@/components/ui-pasto';

/** No cargó: qué pasó y cómo seguir, sin salir de la pantalla. */
export function LoadError({ children, onRetry }: { children: string; onRetry: () => void }) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 font-semibold">
        {children}
      </p>
      <Button onClick={onRetry}>Reintentar</Button>
    </div>
  );
}
