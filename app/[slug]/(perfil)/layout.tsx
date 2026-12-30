import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api-client';
import { getClub } from '@/lib/services/get-club';

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> };

/**
 * Un club que no existe responde 404. Va acá y no en la página: con `loading.tsx`, el skeleton sale antes que la página
 * y la respuesta ya quedó en 200. Los demás errores (suspendido, API caída) los resuelve la página.
 */
export default async function ClubLayout({ children, params }: Props) {
  const { slug } = await params;
  const missing = await getClub(slug).then(
    () => false,
    (e: unknown) => e instanceof ApiError && e.status === 404,
  );
  if (missing) notFound();
  return children;
}
