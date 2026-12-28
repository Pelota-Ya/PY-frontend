import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AccountPage } from '@/components/account/account-page';

export const metadata: Metadata = { title: 'Tu cuenta · Pelota Ya', robots: { index: false } };

export default function CuentaPage() {
  return (
    <Suspense>
      <AccountPage />
    </Suspense>
  );
}
