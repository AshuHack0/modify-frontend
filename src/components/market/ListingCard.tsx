'use client';

import Link from 'next/link';
import { Check, Heart } from 'lucide-react';
import { CONDITIONS, fitsCar } from '@/lib/market/search';
import { inr, market, useMarket } from '@/lib/market/store';
import type { Listing } from '@/lib/market/types';
import { Carousel } from './Carousel';
import styles from './ListingCard.module.css';

export function SaveButton({ id, className = '' }: { id: string; className?: string }) {
  const saved = useMarket().saved.includes(id);
  return (
    <button type="button" className={`${styles.save} ${className}`} onClick={() => market.toggleSaved(id)} aria-pressed={saved} aria-label="Save this part">
      <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}

export function ListingCard({ listing: l, preview }: { listing: Listing; preview?: boolean }) {
  const { car } = useMarket();
  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className={styles.photo}>{l.photos[0] && <img src={l.photos[0]} alt="" loading="lazy" />}</span>
      <span className={styles.title}>{l.title}</span>
      <span className={styles.meta}>{CONDITIONS[l.condition]} · {l.brand}</span>
      <span className={styles.price}>{inr(l.price)}{l.mrp && l.mrp > l.price && <s>{inr(l.mrp)}</s>}</span>
      <span className={styles.meta}>{l.deliveryFee ? `${inr(l.deliveryFee)} delivery` : 'Free delivery'}</span>
      {l.stock === 0 ? <span className={styles.meta}>Sold out</span> : car && fitsCar(l, car) && (
        <span className={styles.fits}><Check size={15} strokeWidth={3} />{l.fits.length ? `Fits your ${car.model}` : 'Fits any car'}</span>
      )}
    </>
  );
  return (
    <article className={styles.card}>
      {preview ? <div className={styles.body}>{body}</div> : <Link href={`/parts/${l.id}`} className={styles.body}>{body}</Link>}
      {!preview && <SaveButton id={l.id} className={styles.corner} />}
    </article>
  );
}

export function ListingGrid({ listings }: { listings: Listing[] }) {
  return <div className={styles.grid}>{listings.map((l) => <ListingCard key={l.id} listing={l} />)}</div>;
}

export function ListingCarousel({ title, href, listings }: { title: string; href?: string; listings: Listing[] }) {
  if (!listings.length) return null;
  return <Carousel title={title} href={href}>{listings.map((l) => <ListingCard key={l.id} listing={l} />)}</Carousel>;
}
