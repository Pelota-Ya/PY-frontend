import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BookingDone } from '@/components/booking/booking-done';
import { BookingDoneSkeleton } from '@/components/booking/booking-skeletons';

// El link de gestión es privado: que no lo indexe nadie.
export const metadata: Metadata = { title: 'Tu turno · Pelota Ya', robots: { index: false, follow: false } };

export default async function ReservaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <Suspense fallback={<BookingDoneSkeleton />}>
      <BookingDone token={token} />
    </Suspense>
  );
}
