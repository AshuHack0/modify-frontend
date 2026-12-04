/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { img } from '@/data/market/listings';
import styles from './SellBanner.module.css';

const COLUMNS = [['brake-pads', 'wheel-multi', 'air-filter', 'springs'], ['battery', 'shock', 'clutch', 'spark-plugs'], ['tyre', 'radiator', 'oil-filter', 'exhaust']];

export function SellBanner() {
  return (
    <section className={styles.sell}>
      <div className={styles.copy}>
        <h2>Got parts to sell?</h2>
        <p>Brake shoes, alloys, a spare radiator: add photos, say which cars it fits, and set your price.</p>
        <Link href="/sell/new" className="btn">List a part</Link>
      </div>
      <div className={styles.wall} aria-hidden>
        {COLUMNS.map((c) => <div key={c[0]}>{c.map((k) => <img key={k} src={img(k)} alt="" loading="lazy" />)}</div>)}
      </div>
    </section>
  );
}
