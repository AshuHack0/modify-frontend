'use client';

import { useState } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/market/store';
import type { Listing } from '@/lib/market/types';
import { ListingGrid } from '../ListingCard';
import styles from './Budget.module.css';

const MIN = 500;
const MAX = 25000;

export function Budget({ listings }: { listings: Listing[] }) {
  const [budget, setBudget] = useState(5000);
  const within = listings.filter((l) => l.price <= budget).sort((a, b) => b.price - a.price);

  return (
    <section className={styles.budget}>
      <div className={styles.control}>
        <label htmlFor="budget">What do you want to spend?</label>
        <output htmlFor="budget">{inr(budget)}</output>
        <input id="budget" type="range" min={MIN} max={MAX} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} style={{ '--fill': `${((budget - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties} aria-valuetext={inr(budget)} />
        <Link className="btn" href={`/parts?max=${budget}`}>See {within.length} {within.length === 1 ? 'part' : 'parts'}</Link>
      </div>
      <div className={styles.parts}><ListingGrid listings={within.slice(0, 3)} /></div>
    </section>
  );
}
