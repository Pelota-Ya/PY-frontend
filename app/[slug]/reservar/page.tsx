import { Suspense } from 'react';
import { BookingPicker } from '@/components/booking/booking-picker';

export default async function ReservarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <BookingPicker slug={slug} />
    </Suspense>
  );
}
