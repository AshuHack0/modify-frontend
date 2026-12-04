'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { inr, useMarket, useReady } from '@/lib/market/store';
import styles from './OrdersView.module.css';

export const STATUS = { placed: 'Order placed', shipped: 'Shipped', delivered: 'Delivered' } as const;
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function OrdersView() {
  const { orders } = useMarket();
  const placed = useSearchParams().get('placed');
  if (!useReady()) return null;
  if (!orders.length) return <div className="empty"><h1>No orders yet</h1><Link href="/parts" className="btn">Browse parts</Link></div>;

  return (
    <div className={styles.page}>
      <h1>Your orders</h1>
      {orders.some((o) => o.id === placed) && <p className={styles.thanks} role="status">Order placed. Pay in cash when it arrives.</p>}
      {orders.map((o) => (
        <section key={o.id} className={styles.order}>
          <header><span>{day(o.placedAt)}</span><span>{o.id}</span><strong>{inr(o.total)}</strong></header>
          {o.lines.map((l) => (
            <div key={l.id} className={styles.line}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.photo} alt="" />
              <div><Link href={`/parts/${l.id}`}><strong>{l.title}</strong></Link><p className="muted">{l.qty} × {inr(l.price)} · {l.seller}</p></div>
              <span>{STATUS[l.status]}</span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
