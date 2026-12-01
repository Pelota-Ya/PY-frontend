export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiInit = RequestInit & { timeoutMs?: number; next?: { revalidate?: number | false; tags?: string[] } };

/** Único punto de acceso HTTP a cancha-ya-api. Funciona en server components y en el navegador. */
export async function api<T>(path: string, { timeoutMs = 10_000, signal, ...init }: ApiInit = {}): Promise<T> {
  if (!API_URL) throw new ApiError(0, 'CONFIG', 'Falta NEXT_PUBLIC_API_URL en el .env.local.');
  const timeout = AbortSignal.timeout(timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch (e) {
    if (timeout.aborted) throw new ApiError(0, 'TIMEOUT', 'Está tardando más de lo normal. Probá de nuevo.');
    if (signal?.aborted) throw e;
    throw new ApiError(0, 'NETWORK', 'No hay conexión. Revisá tu internet y probá de nuevo.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.code ?? 'UNKNOWN', body.message ?? 'Algo salió mal. Probá de nuevo.');
  }
  return (await res.json()) as T;
}
