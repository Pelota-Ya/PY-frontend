import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/account/login-form';

export const metadata: Metadata = { title: 'Entrá a tu cuenta · Pelota Ya', robots: { index: false } };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
