import { Suspense } from 'react';
import type { Viewport } from 'next';
import { MarketHeader } from '@/components/market/MarketHeader';
import { MarketFooter } from '@/components/market/MarketFooter';
import './market.css';

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="market">
      <Suspense><MarketHeader /></Suspense>
      <main>{children}</main>
      <MarketFooter />
    </div>
  );
}
