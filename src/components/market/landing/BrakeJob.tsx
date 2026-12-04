'use client';

/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Link from 'next/link';
import { img } from '@/data/market/listings';
import { applyFilters, readFilters } from '@/lib/market/search';
import { cartTotals, inr, market, useMarket } from '@/lib/market/store';
import type { Car, Listing } from '@/lib/market/types';
import styles from './BrakeJob.module.css';

/** Shown until the visitor adds their own car. */
const EXAMPLE: Car = { make: 'Maruti Suzuki', model: 'Swift', year: 2019 };
const STEPS = ['brake pads', 'brake disc', 'brake shoes'];

export function BrakeJob({ listings, car }: { listings: Listing[]; car: Car | null }) {
  const { cart } = useMarket();
  const [skipped, setSkipped] = useState<string[]>([]);
  const target = car ?? EXAMPLE;
  const kit = STEPS.flatMap((q) => applyFilters(listings, readFilters(new URLSearchParams({ q })), { car: target, saved: [] }).slice(0, 1));
  // With a single match there is no set to sell.
  if (kit.length < 2) return null;

  const chosen = kit.filter((l) => !skipped.includes(l.id));
  const missing = chosen.filter((l) => !cart.some((c) => c.id === l.id));
  const { total, delivery } = cartTotals(chosen.map((listing) => ({ listing, qty: 1 })));

  return (
    <section className={styles.job}>
      <div className={styles.disc} aria-hidden><img src={img('disc-front')} alt="" loading="lazy" /></div>
      <div className={styles.kit}>
        <h2>The whole brake job, one click</h2>
        <p>Every part here fits the {target.make} {target.model} {target.year}.{!car && ' Add your car to see its set.'}</p>
        <ul>
          {kit.map((l) => (
            <li key={l.id}>
              <label>
                <input type="checkbox" checked={!skipped.includes(l.id)} onChange={() => setSkipped(skipped.includes(l.id) ? skipped.filter((x) => x !== l.id) : [...skipped, l.id])} />
                <img src={l.photos[0]} alt="" loading="lazy" />
                <span>{l.title}</span>
                <strong>{inr(l.price)}</strong>
              </label>
            </li>
          ))}
        </ul>
        <div className={styles.buy}>
          <p><strong>{chosen.length ? inr(total) : '₹0'}</strong><span className="muted">{delivery ? `including ${inr(delivery)} delivery` : 'with free delivery'}</span></p>
          {chosen.length > 0 && !missing.length
            ? <Link className="btn" href="/cart">View cart</Link>
            : <button className="btn" disabled={!chosen.length} onClick={() => missing.forEach((l) => market.addToCart(l, 1))}>Add {missing.length || ''} to cart</button>}
        </div>
      </div>
    </section>
  );
}
