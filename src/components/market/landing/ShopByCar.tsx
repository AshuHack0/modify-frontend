'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CARS } from '@/data/market/cars';
import type { Listing } from '@/lib/market/types';
import styles from './ShopByCar.module.css';

export function ShopByCar({ listings }: { listings: Listing[] }) {
  const [make, setMake] = useState(Object.keys(CARS)[0]);
  const models = Object.keys(CARS[make])
    .map((model) => ({ model, n: listings.filter((l) => l.fits.some((f) => f.make === make && f.model === model)).length }))
    .filter((m) => m.n);

  return (
    <section>
      <h2>Shop by car</h2>
      <div className={styles.makes}>
        {Object.keys(CARS).map((m) => <button key={m} aria-pressed={m === make} onClick={() => setMake(m)}>{m}</button>)}
      </div>
      <div className={styles.models} key={make} aria-live="polite">
        {models.map(({ model, n }, i) => (
          <Link key={model} href={`/parts?q=${encodeURIComponent(`${make} ${model}`)}&all=1`} style={{ animationDelay: `${i * 50}ms` }} aria-label={`${model}, ${n} parts`}>
            {model}<sup>{n}</sup>
          </Link>
        ))}
      </div>
    </section>
  );
}
