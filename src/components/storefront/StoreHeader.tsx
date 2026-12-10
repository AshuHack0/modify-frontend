'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { market, useMarket } from '@/lib/market/store';
import { NAV_CATEGORIES } from './links';
import styles from './StoreHeader.module.css';

export function StoreHeader() {
  const router = useRouter();
  const { car, cart } = useMarket();
  const count = cart.reduce((n, c) => n + c.qty, 0);

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q')).trim();
    router.push(q ? `/parts?q=${encodeURIComponent(q)}&all=1` : '/parts');
  }

  return (
    <header className={`${styles.header} store_marker`}>
      <div className={styles.announce}>
        <div className={styles.inner}>
          <p className={styles.promise}>
            <span>Fitment guaranteed on every part</span>
            <img src="/home/dot-ann.svg" alt="" width={3} height={3} />
            <span>Free 30-day returns</span>
            <img src="/home/dot-ann.svg" alt="" width={3} height={3} />
            <span>2,400+ verified sellers</span>
          </p>
          <nav className={styles.utility} aria-label="Help">
            <Link href="/orders">Track order</Link>
            <Link href="/sell">Sell on Modified</Link>
            <Link href="/#how">Help</Link>
          </nav>
        </div>
      </div>

      <div className={styles.main}>
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label="Modified home">
            <span><img src="/home/m-mark.svg" alt="" width={34} height={34} /></span>
            MODIFIED
          </Link>
          <form className={styles.search} role="search" onSubmit={search}>
            <img src="/home/icon-search.svg" alt="" width={18} height={18} />
            <input name="q" type="search" placeholder="Search parts, brands or a part number" aria-label="Search parts" />
            <button>Search</button>
          </form>
          <div className={styles.actions}>
            <Link href="/#garage" className={styles.garage}>
              <img src="/home/icon-car.svg" alt="" width={20} height={20} />
              <span>
                <small>Your garage</small>
                <strong>{car ? `${car.year} ${car.make} ${car.model}` : 'Add a vehicle'}</strong>
              </span>
              <img src="/home/icon-chevron-garage.svg" alt="" width={16} height={16} />
            </Link>
            {car && <button className={styles.clear} onClick={() => market.setCar(null)}>Remove car</button>}
            <nav className={styles.icons} aria-label="Account">
              <Link href="/parts" aria-label="Compare parts"><img src="/home/icon-compare.svg" alt="" width={22} height={22} /></Link>
              <Link href="/parts?saved=1&all=1" aria-label="Saved parts"><img src="/home/icon-heart.svg" alt="" width={22} height={22} /></Link>
              <Link href="/cart" aria-label={`Cart, ${count} items`} className={styles.cart}>
                <img src="/home/icon-cart.svg" alt="" width={22} height={22} />
                {count > 0 && <b>{count}</b>}
              </Link>
              <Link href="/orders" aria-label="Your orders"><img src="/home/icon-user.svg" alt="" width={22} height={22} /></Link>
            </nav>
          </div>
        </div>
      </div>

      <div className={styles.nav}>
        <div className={styles.inner}>
          <nav className={styles.cats} aria-label="Categories">
            <Link href="/parts" className={styles.all}>All parts <img src="/home/icon-chevron-nav.svg" alt="" width={14} height={14} /></Link>
            {NAV_CATEGORIES.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </nav>
          <nav className={styles.navRight} aria-label="More">
            <Link href="/sell" className={styles.sell}>Sell on Modified</Link>
            <Link href="/studio">Build threads</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
