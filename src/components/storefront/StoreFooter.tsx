/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import styles from './StoreFooter.module.css';

/** Items without an href have no page yet. */
const COLUMNS: [string, [string, string?][]][] = [
  ['Shop', [['All categories', '/parts'], ['New listings', '/parts?sort=new&all=1'], ['Shop by vehicle', '/#vehicles'], ['Deals', '/parts?deal=1&all=1'], ['Gift cards']]],
  ['Sell', [['Start selling', '/sell/new'], ['Seller handbook', '/sell'], ['Fees'], ['Seller support']]],
  ['Modified', [['About us'], ['Build threads', '/studio'], ['Careers'], ['Press']]],
  ['Support', [['Help centre', '/#how'], ['Track an order', '/orders'], ['Returns', '/orders'], ['Contact us']]],
];
const LEGAL = ['Terms', 'Privacy', 'Cookies', 'Accessibility'];

export function StoreFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}><span><img src="/home/m-mark-footer.svg" alt="" width={30} height={30} /></span>MODIFIED</Link>
            <p>The marketplace for modified cars. Verified sellers, guaranteed fitment, freight quoted up front.</p>
          </div>
          {COLUMNS.map(([title, links]) => (
            <div key={title} className={styles.col}>
              <h3>{title}</h3>
              <ul>{links.map(([label, href]) => <li key={label}>{href ? <Link href={href}>{label}</Link> : <span>{label}</span>}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className={styles.bottom}>
          <p>© 2026 Modified. All rights reserved.</p>
          <ul>{LEGAL.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
