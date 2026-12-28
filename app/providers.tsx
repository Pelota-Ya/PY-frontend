'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { ApiError } from '@/lib/api-client';

const retry = (failureCount: number, error: Error) =>
  failureCount < 1 &&
  // Un timeout ya esperó 10 s: reintentar duplica la espera antes de mostrar el aviso.
  !(error instanceof ApiError && (error.code === 'TIMEOUT' || (error.status >= 400 && error.status < 500)));

// 'always': sin señal el pedido falla enseguida con "No hay conexión" y Reintentar, en vez de quedar en pausa sin aviso.
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 10_000, retry, networkMode: 'always' } } }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        // Arriba: abajo taparía el botón principal de la pantalla.
        position="top-center"
        offset={{ top: 88 }}
        mobileOffset={{ top: 72 }} // Debajo de la cabecera, para no tapar sus botones.
        containerAriaLabel="Avisos"
        icons={{ success: <Check className="size-5 text-accent" aria-hidden /> }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              'flex w-full items-center gap-3 rounded-xl bg-foreground px-4 py-3.5 text-base font-semibold text-background shadow-lg',
          },
        }}
      />
    </QueryClientProvider>
  );
}
