import Link from 'next/link';
import { MARKET_CATEGORIES } from '@/data/market/listings';
import styles from './MarketFooter.module.css';

export function MarketFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div>
          <h3>Buy</h3>
          {MARKET_CATEGORIES.slice(0, 5).map((c) => <Link key={c.id} href={`/parts?cat=${c.id}`}>{c.name}</Link>)}
        </div>
        <div>
          <h3>Sell</h3>
          <Link href="/sell/new">List a part</Link>
          <Link href="/sell">Seller hub</Link>
        </div>
        <div>
          <h3>3D studio</h3>
          <Link href="/studio">Try parts on a car</Link>
          <Link href="/vehicles">All 3D models</Link>
        </div>
        <p>Demo marketplace. Sellers, part brands, prices and stock are made up, and product images are illustrations. Car names only say what a part fits.{' '}
          Car image: <a className="link" href="https://sketchfab.com/3d-models/bmw-m4-competition-2021-3e3e2c71612a476fab22d40758854b8e" target="_blank" rel="noreferrer">BMW M4 Competition 2021</a> by 3DCars4U,
          {' '}<a className="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, recoloured. <Link className="link" href="/credits">Photo credits</Link>.
        </p>
      </div>
    </footer>
  );
}
