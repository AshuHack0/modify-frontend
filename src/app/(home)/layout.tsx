import type { Viewport } from 'next';
import { Inter } from 'next/font/google';
import { StoreFooter } from '@/components/storefront/StoreFooter';
import { StoreHeader } from '@/components/storefront/StoreHeader';
import styles from '@/components/storefront/store.module.css';

/** The Figma storefront design ("Modified · Web"), set in Inter. */
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${styles.store} ${inter.className}`}>
      <StoreHeader />
      <main>{children}</main>
      <StoreFooter />
    </div>
  );
}
