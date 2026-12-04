'use client';

/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import type { Listing } from '@/lib/market/types';
import { SaveButton } from '../ListingCard';
import styles from './Gallery.module.css';

/** Photos with thumbnails. Pointing at the photo zooms into that spot. */
export function Gallery({ listing: l }: { listing: Listing }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');

  return (
    <div className={`${styles.gallery} ${l.photos.length > 1 ? '' : styles.single}`}>
      {l.photos.length > 1 && (
        <div className={styles.thumbs}>
          {l.photos.map((src, i) => (
            <button key={i} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} aria-label={`Photo ${i + 1}`} aria-pressed={i === active}><img src={src} alt="" /></button>
          ))}
        </div>
      )}
      <div
        className={styles.photo}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <img key={active} src={l.photos[active] ?? l.photos[0]} alt={l.title} style={{ transformOrigin: origin }} />
        <SaveButton id={l.id} className={styles.save} />
      </div>
    </div>
  );
}
