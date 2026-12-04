import { Suspense } from 'react';
import { CheckoutView } from '@/components/market/CheckoutView';

export const metadata = { title: 'Checkout — Modified' };

export default function Page() {
  return <Suspense><CheckoutView /></Suspense>;
}
