import { Suspense } from 'react';
import { SellForm } from '@/components/market/SellForm';

export const metadata = { title: 'List a part — Modified' };

export default function Page() {
  return <Suspense><SellForm /></Suspense>;
}
