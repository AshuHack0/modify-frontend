'use client';

/* eslint-disable @next/next/no-img-element */
import { Fragment } from 'react';
import Link from 'next/link';
import { GOES_WITH } from '@/data/market/details';
import { fitsCar } from '@/lib/market/search';
import { cartTotals, inr, market, useMarket } from '@/lib/market/store';
import type { Car, Listing } from '@/lib/market/types';
import styles from './Bundle.module.css';

/** This part plus others for the same car, added to the cart together. */
export function Bundle({ listing: l, listings, car }: { listing: Listing; listings: Listing[]; car: Car }) {
  const { cart } = useMarket();
  const extras = (l.guide ? GOES_WITH[l.guide] ?? [] : []).flatMap(
    (g) => listings.find((x) => x.guide === g && x.id !== l.id && x.stock > 0 && x.condition === 'new' && x.fits.length && fitsCar(x, car)) ?? [],
  );
  if (!extras.length || !l.stock) return null;

  const set = [l, ...extras];
  const missing = set.filter((x) => !cart.some((c) => c.id === x.id));
  const { total, delivery } = cartTotals(set.map((listing) => ({ listing, qty: 1 })));

  return (
    <section className={styles.bundle}>
      <div className={styles.items}>
        {set.map((x, i) => (
          <Fragment key={x.id}>
            {i > 0 && <span className={styles.plus} aria-hidden>+</span>}
            <Link href={`/parts/${x.id}`}>
              <img src={x.photos[0]} alt="" loading="lazy" />
              <span>{x.title}</span>
              <strong>{inr(x.price)}</strong>
            </Link>
          </Fragment>
        ))}
      </div>
      <div className={styles.total}>
        <h2>Get it all done</h2>
        <p>All {set.length} fit the {car.make} {car.model}.</p>
        <strong>{inr(total)}</strong>
        <p>{delivery ? `Including ${inr(delivery)} delivery` : 'With free delivery'}</p>
        {missing.length ? <button className="btn" onClick={() => missing.forEach((x) => market.addToCart(x, 1))}>Add {missing.length === 1 ? '1 part' : `${missing.length} parts`} to cart</button> : <Link className="btn" href="/cart">View cart</Link>}
      </div>
    </section>
  );
}
