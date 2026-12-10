import { Suspense } from 'react';
import { BookingPicker } from '@/components/booking/booking-picker';
import { BookingPickerSkeleton } from '@/components/booking/booking-skeletons';

export default async function ReservarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<BookingPickerSkeleton />}>
      <BookingPicker slug={slug} />
    </Suspense>
  );
}
