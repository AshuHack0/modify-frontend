import { inr } from '@/lib/market/store';
import styles from './OrderSummary.module.css';

export function OrderSummary({ items, delivery, total, children }: { items: number; delivery: number; total: number; children?: React.ReactNode }) {
  return (
    <aside className={styles.summary}>
      <h2>Summary</h2>
      <p><span>Parts</span><span>{items ? inr(items) : '₹0'}</span></p>
      <p><span>Delivery</span><span>{items ? inr(delivery) : '₹0'}</span></p>
      <p className={styles.total}><span>Total</span><span>{total ? inr(total) : '₹0'}</span></p>
      {children}
    </aside>
  );
}
