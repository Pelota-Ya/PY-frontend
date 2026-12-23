import type { Metadata } from 'next';
import { MyBookings } from '@/components/account/my-bookings';

export const metadata: Metadata = { title: 'Mis turnos · Pelota Ya', robots: { index: false } };

export default function MyBookingsPage() {
  return <MyBookings />;
}
