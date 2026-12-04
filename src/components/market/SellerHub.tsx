'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { img } from '@/data/market/listings';
import { inr, market, useListings, useMarket, useReady } from '@/lib/market/store';
import { STATUS, day } from './OrdersView';
import styles from './SellerHub.module.css';

const STEPS = [
  ['Add photos and details', 'Title, condition, part number and price.'],
  ['Say which cars it fits', 'Buyers with those cars see your part first.'],
  ['Ship when it sells', 'Orders show up here with the delivery address.'],
];

export function SellerHub() {
  const mine = useListings().filter((l) => l.mine);
  const { orders } = useMarket();
  const listed = useSearchParams().get('listed');
  const sales = orders.flatMap((o) => o.lines.filter((l) => l.mine).map((l) => ({ ...l, order: o })));
  if (!useReady()) return null;

  if (!mine.length && !sales.length) {
    return (
      <div className={styles.intro}>
        <div>
          <h1>Sell your car parts</h1>
          <p>New, refurbished or used. Any part, any car.</p>
          <Link href="/sell/new" className="btn">List your first part</Link>
          <ol>{STEPS.map(([t, d]) => <li key={t}><strong>{t}</strong><span className="muted">{d}</span></li>)}</ol>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img('wheel-y')} alt="" />
      </div>
    );
  }

  const toShip = sales.filter((s) => s.status === 'placed').length;
  const stats = [['On sale', mine.filter((l) => l.stock > 0).length], ['To ship', toShip], ['Total sales', inr(sales.reduce((n, s) => n + s.price * s.qty, 0)).replace('Free', '₹0')]];

  return (
    <div className={styles.page}>
      <div className={styles.head}><h1>Seller hub</h1><Link href="/sell/new" className="btn">List a part</Link></div>
      {mine.some((l) => l.id === listed) && <p className={styles.live} role="status">Your part is on sale. <Link className="link" href={`/parts/${listed}`}>View it</Link></p>}
      <dl className={styles.stats}>{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

      <section>
        <h2>Orders</h2>
        {sales.length ? (
          <div className={styles.scroll}><table>
            <thead><tr><th>Part</th><th>Ship to</th><th>Ordered</th><th>Status</th><th /></tr></thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.order.id + s.id}>
                  <td><strong>{s.qty} × {s.title}</strong><br />{inr(s.price * s.qty)}</td>
                  <td>{s.order.address.name}, {s.order.address.phone}<br />{s.order.address.line}, {s.order.address.city} {s.order.address.pincode}</td>
                  <td>{day(s.order.placedAt)}</td>
                  <td>{STATUS[s.status]}</td>
                  <td>
                    {s.status !== 'delivered' && (
                      <button className="btn ghost small" onClick={() => market.setLineStatus(s.order.id, s.id, s.status === 'placed' ? 'shipped' : 'delivered')}>
                        {s.status === 'placed' ? 'Mark shipped' : 'Mark delivered'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <p className="muted">No orders yet. They appear here when someone buys your part.</p>}
      </section>

      <section>
        <h2>Your parts</h2>
        <div className={styles.scroll}><table>
          <thead><tr><th>Part</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {mine.map((l) => (
              <tr key={l.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <td><Link href={`/parts/${l.id}`} className={styles.part}><img src={l.photos[0]} alt="" /><strong>{l.title}</strong></Link></td>
                <td>{inr(l.price)}</td>
                <td>{l.stock || 'Sold out'}</td>
                <td className={styles.actions}>
                  <Link className="link" href={`/sell/new?id=${l.id}`}>Edit</Link>
                  <button className="link" onClick={() => market.removeListing(l.id)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
