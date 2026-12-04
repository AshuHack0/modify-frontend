'use client';

/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Link from 'next/link';
import { MARKET_CATEGORIES, categoryName, img } from '@/data/market/listings';
import { inr } from '@/lib/market/store';
import type { CategoryKey, Listing } from '@/lib/market/types';
import styles from './CarMap.module.css';

/** Where each category sits on public/market/car.webp, in % of the image. */
const SPOTS: [CategoryKey, number, number][] = [
  ['exterior', 11, 26], ['suspension', 23, 42], ['wheels', 18, 60], ['clutch', 48, 66],
  ['electrical', 63, 39], ['filters', 79, 42], ['brakes', 68, 67], ['cooling', 92, 57],
];

export function CarMap({ listings }: { listings: Listing[] }) {
  const [active, setActive] = useState<CategoryKey>('brakes');
  const category = MARKET_CATEGORIES.find((c) => c.id === active)!;
  const parts = listings.filter((l) => l.category === active);

  return (
    <section className={styles.map}>
      <div className={styles.head}>
        <h2>Tap the part of the car you&apos;re fixing</h2>
      </div>
      <div className={styles.car}>
        <img src={img('car')} alt="Silver coupé, side view" loading="lazy" width={1800} height={900} />
        {SPOTS.map(([id, x, y]) => (
          <button key={id} style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={id === active} aria-label={categoryName(id)} onClick={() => setActive(id)} onMouseEnter={() => setActive(id)}>
            <span>{categoryName(id)}</span>
          </button>
        ))}
      </div>
      <div className={styles.card} aria-live="polite">
        <img src={img(category.photo)} alt="" />
        <div>
          <h3>{category.name}</h3>
          <p>{parts.length ? `${parts.length} ${parts.length === 1 ? 'part' : 'parts'} from ${inr(Math.min(...parts.map((p) => p.price)))}` : 'Nothing in stock right now'}</p>
        </div>
        <Link className="btn small" href={`/parts?cat=${active}`}>Shop {category.name.toLowerCase()}</Link>
      </div>
    </section>
  );
}
