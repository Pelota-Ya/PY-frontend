'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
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
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
