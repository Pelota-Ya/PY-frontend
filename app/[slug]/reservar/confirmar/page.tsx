import { Suspense } from 'react';
import { ConfirmForm } from '@/components/booking/confirm-form';
import { ConfirmSkeleton } from '@/components/booking/booking-skeletons';

export default async function ConfirmarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<ConfirmSkeleton />}>
      <ConfirmForm slug={slug} />
    </Suspense>
  );
}
