import { Suspense } from 'react';
import { OrdersView } from '@/components/market/OrdersView';

export const metadata = { title: 'Your orders — Modified' };

export default function Page() {
  return <Suspense><OrdersView /></Suspense>;
}
