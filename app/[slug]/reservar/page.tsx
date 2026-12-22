import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * "Elegí tu turno" ahora está en el link del club. Esta ruta queda para los links viejos (compartidos o guardados):
 * lleva al club con la misma selección.
 */
export default async function ReservarPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') qs.set(k, v);
  redirect(qs.size > 0 ? `/${slug}?${qs}` : `/${slug}`);
}
