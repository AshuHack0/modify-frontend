/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { Listing } from '@/lib/market/types';
import { Carousel } from '../Carousel';
import styles from './Shops.module.css';

export function Shops({ listings }: { listings: Listing[] }) {
  const shops = new Map<string, Listing[]>();
  for (const l of listings) shops.set(l.seller, [...(shops.get(l.seller) ?? []), l]);
  const top = Array.from(shops).sort((a, b) => b[1].length - a[1].length).slice(0, 10);

  return (
    <Carousel title="Shops on Modified" wide>
      {top.map(([name, parts]) => {
        const photos = Array.from(new Set(parts.map((p) => p.photos[0]))).slice(0, 3);
        return (
          <Link key={name} className={styles.shop} href={`/parts?seller=${encodeURIComponent(name)}&all=1`}>
            <span className={`${styles.photos} ${photos.length === 3 ? styles.three : ''}`}>{photos.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}</span>
            <strong>{name}</strong>
            <span className="muted">{parts[0].city} · {parts.length} {parts.length === 1 ? 'part' : 'parts'}</span>
          </Link>
        );
      })}
    </Carousel>
  );
}
