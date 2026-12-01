import { Suspense } from 'react';
import { ConfirmForm } from '@/components/booking/confirm-form';

export default async function ConfirmarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <ConfirmForm slug={slug} />
    </Suspense>
  );
}
