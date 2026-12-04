import { Suspense } from 'react';
import { Results } from '@/components/market/Results';

export const metadata = { title: 'Car parts — Modified' };

export default function Page() {
  return <Suspense><Results /></Suspense>;
}
