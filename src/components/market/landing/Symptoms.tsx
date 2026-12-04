'use client';

import { useState } from 'react';
import Link from 'next/link';
import { applyFilters, readFilters } from '@/lib/market/search';
import type { Car, Listing } from '@/lib/market/types';
import { ListingGrid } from '../ListingCard';
import styles from './Symptoms.module.css';

const SYMPTOMS = [
  { says: 'It squeals when I brake', cause: 'Often worn brake pads. If it grinds, check the discs too and stop driving it until they are done.', q: 'brake pads' },
  { says: 'It won’t start', cause: 'Slow cranking or clicking usually points to the battery. Most last three to five years.', q: 'battery' },
  { says: 'It thuds over bumps', cause: 'Commonly tired shock absorbers. Replace them in pairs.', q: 'shocks' },
  { says: 'It runs hot', cause: 'Could be low coolant or a blocked or leaking radiator. Let it cool fully before opening the cap.', q: 'radiator' },
  { says: 'It revs but won’t pull', cause: 'A slipping clutch does this, mostly uphill or in higher gears.', q: 'clutch' },
  { says: 'It idles rough', cause: 'Start with the cheap parts: spark plugs, then the air filter.', q: 'spark plugs' },
];

export function Symptoms({ listings, car }: { listings: Listing[]; car: Car | null }) {
  const [open, setOpen] = useState(0);
  const s = SYMPTOMS[open];
  const parts = applyFilters(listings, readFilters(new URLSearchParams({ q: s.q })), { car, saved: [] }).slice(0, 3);

  return (
    <section className={styles.symptoms}>
      <div>
        <h2>What&apos;s your car doing?</h2>
        <ul>
          {SYMPTOMS.map((x, i) => <li key={x.q}><button aria-pressed={i === open} onClick={() => setOpen(i)}>{x.says}</button></li>)}
        </ul>
      </div>
      <div className={styles.answer} aria-live="polite">
        <p key={s.q}>{s.cause}</p>
        {parts.length ? <ListingGrid listings={parts} /> : <p className="muted">No {s.q} listed for your {car?.model ?? 'car'} right now.</p>}
        <Link className="link" href={`/parts?q=${encodeURIComponent(s.q)}`}>See all {s.q}</Link>
      </div>
    </section>
  );
}
