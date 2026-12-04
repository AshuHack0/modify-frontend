'use client';

import Link from 'next/link';
import { cartTotals, inr, market, resolveCart, useListings, useMarket, useReady } from '@/lib/market/store';
import { OrderSummary } from './OrderSummary';
import styles from './CartView.module.css';

export function CartView() {
  const lines = resolveCart(useMarket().cart, useListings());
  if (!useReady()) return null;
  if (!lines.length) return <div className="empty"><h1>Your cart is empty</h1><Link href="/parts" className="btn">Browse parts</Link></div>;

  return (
    <>
      <h1>Cart</h1>
      <div className={styles.layout}>
        <ul className={styles.lines}>
          {lines.map(({ listing: l, qty }) => (
            <li key={l.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.photos[0]} alt="" />
              <div>
                <Link href={`/parts/${l.id}`}><strong>{l.title}</strong></Link>
                <p className="muted">{l.seller} · {l.deliveryFee ? `${inr(l.deliveryFee)} delivery` : 'Free delivery'}</p>
                <div className={styles.controls}>
                  {qty ? (
                    <select className="input" value={qty} onChange={(e) => market.setQty(l.id, Number(e.target.value))} aria-label={`Quantity of ${l.title}`}>
                      {Array.from({ length: Math.max(qty, Math.min(l.stock, 10)) }, (_, i) => <option key={i}>{i + 1}</option>)}
                    </select>
                  ) : <span className="alert">Sold out</span>}
                  <button className="link" onClick={() => market.setQty(l.id, 0)}>Remove</button>
                </div>
              </div>
              <strong>{qty > 0 && inr(l.price * qty)}</strong>
            </li>
          ))}
        </ul>
        <OrderSummary {...cartTotals(lines)}>
          {lines.some((l) => l.qty) && <Link href="/checkout" className="btn">Go to checkout</Link>}
        </OrderSummary>
      </div>
    </>
  );
}
