'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cartTotals, market, resolveCart, useListings, useMarket, useReady } from '@/lib/market/store';
import { OrderSummary } from './OrderSummary';
import styles from './CheckoutView.module.css';

export function CheckoutView() {
  const params = useSearchParams();
  const router = useRouter();
  const listings = useListings();
  const { cart } = useMarket();
  const ready = useReady();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const buy = params.get('buy');
  const buyNow = buy ? { id: buy, qty: Math.max(1, Math.floor(Number(params.get('qty'))) || 1) } : undefined;
  const lines = resolveCart(buyNow ? [buyNow] : cart, listings).filter((l) => l.qty);

  if (!ready || placing) return null;
  if (!lines.length) return <div className="empty"><h1>Nothing to check out</h1><Link href="/parts" className="btn">Browse parts</Link></div>;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k)).trim();
    try {
      const id = market.placeOrder({ name: get('name'), phone: get('phone'), line: get('line'), city: get('city'), pincode: get('pincode') }, buyNow);
      if (!id) return setError('These parts have just sold out.');
      setPlacing(true);
      router.replace(`/orders?placed=${id}`);
    } catch {
      setError('Your browser storage is full, so the order could not be saved.');
    }
  }

  return (
    <form className={styles.layout} onSubmit={submit}>
      <div className={styles.form}>
        <h1>Checkout</h1>
        <h2>Delivery address</h2>
        <label className="field">Full name<input name="name" autoComplete="name" required minLength={2} /></label>
        <label className="field">Mobile number<input name="phone" type="tel" autoComplete="tel-national" inputMode="numeric" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" /></label>
        <label className="field">Address<input name="line" autoComplete="street-address" required minLength={5} /></label>
        <div className={styles.two}>
          <label className="field">City<input name="city" autoComplete="address-level2" required /></label>
          <label className="field">PIN code<input name="pincode" autoComplete="postal-code" inputMode="numeric" required pattern="[1-9][0-9]{5}" title="6-digit PIN code" /></label>
        </div>
        <h2>Payment</h2>
        <p className={styles.pay}><strong>Cash on delivery</strong><span className="muted">This is a demo: nothing is charged or shipped.</span></p>
      </div>
      <OrderSummary {...cartTotals(lines)}>
        <ul className={styles.items}>{lines.map(({ listing: l, qty }) => <li key={l.id}>{qty} × {l.title}</li>)}</ul>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn">Place order</button>
      </OrderSummary>
    </form>
  );
}
