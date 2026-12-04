import { Suspense } from 'react';
import { SellerHub } from '@/components/market/SellerHub';

export const metadata = { title: 'Sell car parts — Modified' };

export default function Page() {
  return <Suspense><SellerHub /></Suspense>;
}
