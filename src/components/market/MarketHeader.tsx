'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Car, Heart, Package, Search, ShoppingCart, Store, X } from 'lucide-react';
import { MARKET_CATEGORIES } from '@/data/market/listings';
import { market, useMarket } from '@/lib/market/store';
import { CarPicker } from './CarPicker';
import styles from './MarketHeader.module.css';

export function MarketHeader() {
  const { car, cart, saved } = useMarket();
  const params = useSearchParams();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const count = cart.reduce((n, c) => n + c.qty, 0);

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => String(v).trim() && next.set(k, String(v).trim()));
    router.push(`/parts?${next}`);
  }

  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <Link href="/" className={styles.logo} aria-label="Modified home">MODIFIED</Link>
        <form key={`${q}|${cat}`} className={styles.search} onSubmit={search} role="search">
          <Search size={19} aria-hidden />
          <input name="q" type="search" defaultValue={q} placeholder="Search parts, brands or part numbers" aria-label="Search parts" />
          <select name="cat" defaultValue={cat} aria-label="Category">
            <option value="">All categories</option>
            {MARKET_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="btn">Search</button>
        </form>
        <nav className={styles.actions} aria-label="Account">
          <Link href="/sell"><Store size={21} /><span>Sell</span></Link>
          <Link href="/parts?saved=1&all=1"><Heart size={21} /><span>Saved</span>{saved.length > 0 && <b>{saved.length}</b>}</Link>
          <Link href="/orders"><Package size={21} /><span>Orders</span></Link>
          <Link href="/cart"><ShoppingCart size={21} /><span>Cart</span>{count > 0 && <b>{count}</b>}</Link>
        </nav>
      </div>
      <div className={styles.bar}>
        <div className={styles.barInner}>
          <div className={styles.car}>
            <button onClick={() => dialog.current?.showModal()}>
              <Car size={18} />{car ? `${car.make} ${car.model} ${car.year}` : 'Add your car'}
            </button>
            {car && <button onClick={() => market.setCar(null)} aria-label="Remove car"><X size={16} /></button>}
          </div>
          <nav className={styles.cats} aria-label="Categories">
            {MARKET_CATEGORIES.map((c) => <Link key={c.id} href={`/parts?cat=${c.id}`}>{c.name}</Link>)}
          </nav>
        </div>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label="Choose your car" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div>
          <h2>Which car are you fixing?</h2>
          <p className="muted">We&apos;ll only show parts that fit it.</p>
          <CarPicker stacked label="Save car" onDone={() => dialog.current?.close()} />
          <button className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close"><X size={20} /></button>
        </div>
      </dialog>
    </header>
  );
}
