'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { GUIDES } from '@/data/market/details';
import { categoryName } from '@/data/market/listings';
import { CONDITIONS, fitsCar } from '@/lib/market/search';
import { useListings, useMarket, useReady } from '@/lib/market/store';
import type { Spec } from '@/lib/market/types';
import { ListingCarousel } from './ListingCard';
import { Bundle } from './product/Bundle';
import { BuyBox } from './product/BuyBox';
import { Gallery } from './product/Gallery';
import styles from './ProductView.module.css';

export function ProductView({ id }: { id: string }) {
  const listings = useListings();
  const ready = useReady();
  const { car } = useMarket();
  const l = listings.find((x) => x.id === id);

  if (!l) {
    return ready ? (
      <div className="empty"><h1>This part is no longer listed</h1><Link className="btn" href="/parts">Browse all parts</Link></div>
    ) : null;
  }

  const others = listings.filter((x) => x.id !== l.id && x.stock > 0);
  const guide = l.guide && GUIDES[l.guide];
  const specs = l.specs ?? [];
  const facts: Spec[] = [
    ...specs, ['Condition', CONDITIONS[l.condition]], ['Brand', l.brand], ...(l.partNumber ? [['Part number', l.partNumber] as Spec] : []),
  ];
  // The car the suggestions are for: the visitor's if this part fits it, else the first one it's listed for.
  const target = car && l.fits.length && fitsCar(l, car) ? car : l.fits[0] && { make: l.fits[0].make, model: l.fits[0].model, year: l.fits[0].to };
  const sameKind = others.filter((x) => x.category === l.category).slice(0, 12);
  const seller = others.filter((x) => x.seller === l.seller);

  return (
    <div className={styles.page}>
      <div>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/parts">All parts</Link> / <Link href={`/parts?cat=${l.category}`}>{categoryName(l.category)}</Link>
        </nav>
        <div className={styles.layout}>
          <div className={styles.gallery}><Gallery listing={l} /></div>
          <aside className={styles.buy}><BuyBox listing={l} /></aside>

          <div className={styles.details}>
            {specs.length > 0 && (
              <dl className={styles.key}>{specs.slice(0, 3).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            )}

            <section>
              <h2>About this part</h2>
              <p className={styles.text}>{l.description}</p>
              <div className={styles.two}>
                <dl className={styles.facts}>{facts.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                {!!l.inBox?.length && (
                  <div className={styles.inBox}><h3>In the box</h3><ul>{l.inBox.map((x) => <li key={x}><Check size={18} strokeWidth={3} />{x}</li>)}</ul></div>
                )}
              </div>
            </section>

            {l.fits.length > 0 && (
              <section>
                <h2>Cars it fits</h2>
                <ul className={styles.cars}>
                  {l.fits.map((f, i) => {
                    const mine = car && fitsCar({ fits: [f] }, car);
                    return <li key={i} className={mine ? styles.mine : undefined}><span>{f.make}</span><strong>{f.model}</strong><span>{f.from} to {f.to}{mine && ' · Your car'}</span></li>;
                  })}
                </ul>
              </section>
            )}

            {guide && (
              <section>
                <h2>Fitting it</h2>
                <p className={styles.level}><span>{guide.level}</span><span>{guide.time}</span></p>
                <ol className={styles.steps}>{guide.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                {guide.tools.length > 0 && <p><strong>You&apos;ll need:</strong> {guide.tools.join(', ').toLowerCase()}.</p>}
                {guide.note && <p className={styles.note}>{guide.note}</p>}
              </section>
            )}

            <section className={styles.seller}>
              <span aria-hidden>{l.seller.charAt(0).toUpperCase()}</span>
              <div><h3>{l.seller}</h3><p className="muted">{l.city} · {seller.length + 1} {seller.length ? 'parts' : 'part'} on sale</p></div>
              <Link className="btn ghost" href={`/parts?seller=${encodeURIComponent(l.seller)}&all=1`}>Visit shop</Link>
            </section>
          </div>
        </div>
      </div>

      {target && <Bundle listing={l} listings={listings} car={target} />}
      {target && <ListingCarousel title={`More for the ${target.model}`} href={`/parts?q=${encodeURIComponent(`${target.make} ${target.model}`)}&all=1`} listings={others.filter((x) => x.fits.length && fitsCar(x, target)).slice(0, 12)} />}
      {sameKind.length > 3 && <ListingCarousel title={`More in ${categoryName(l.category)}`} href={`/parts?cat=${l.category}&all=1`} listings={sameKind} />}
    </div>
  );
}
