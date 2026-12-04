'use client';

/* eslint-disable @next/next/no-img-element */
import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { img } from '@/data/market/listings';
import styles from './Compare.module.css';

/** Drag across the car: stock on one side, modified on the other. */
export function Compare() {
  const [x, setX] = useState(52);
  return (
    <section className={styles.compare}>
      <div className={styles.copy}>
        <h2>Stock or modified?</h2>
        <p>Drag across the car. Then try wheels, wings and paint yourself in 3D.</p>
        <Link href="/studio" className="btn">Open the 3D studio</Link>
      </div>
      <div className={styles.stage} style={{ '--x': `${x}%` } as CSSProperties}>
        <img src={img('car')} alt="Silver car with black wheels" loading="lazy" width={1800} height={900} />
        <img src={img('car-modified')} alt="The same car in orange" loading="lazy" width={1800} height={900} />
        <i aria-hidden />
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Compare stock and modified" />
      </div>
    </section>
  );
}
