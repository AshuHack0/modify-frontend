/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { MARKET_CATEGORIES, img } from '@/data/market/listings';
import styles from './Categories.module.css';

/** Panels that open up as you point at them; a swipe row on phones. */
export function Categories() {
  return (
    <section>
      <h2>Shop by category</h2>
      <div className={styles.panels}>
        {MARKET_CATEGORIES.map((c) => (
          <Link key={c.id} href={`/parts?cat=${c.id}`}>
            <img src={img(c.photo)} alt="" loading="lazy" />
            <strong>{c.name}</strong>
            <span>{c.hint}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
