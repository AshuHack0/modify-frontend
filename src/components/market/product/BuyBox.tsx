'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Banknote, Check, CircleAlert, CircleCheck, Minus, Plus, RotateCcw, Truck } from 'lucide-react';
import { CONDITIONS, fitsCar } from '@/lib/market/search';
import { inr, market, useMarket, useReady } from '@/lib/market/store';
import type { Listing } from '@/lib/market/types';
import { CarPicker } from '../CarPicker';
import styles from './BuyBox.module.css';

const arrival = (days: number) =>
  new Date(Date.now() + days * 864e5).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export function BuyBox({ listing: l }: { listing: Listing }) {
  const router = useRouter();
  const ready = useReady();
  const { car, cart } = useMarket();
  const [picked, setQty] = useState(1);
  const [barOn, setBarOn] = useState(false);
  const buttons = useRef<HTMLDivElement>(null);
  const qty = Math.max(1, Math.min(picked, l.stock));
  const inCart = cart.find((c) => c.id === l.id)?.qty ?? 0;
  const fits = car && fitsCar(l, car);
  const off = l.mrp && l.mrp > l.price ? l.mrp - l.price : 0;

  // Phones get a bar at the bottom whenever the main buttons are off screen.
  useEffect(() => {
    if (!buttons.current) return;
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting));
    io.observe(buttons.current);
    return () => io.disconnect();
  }, [l.stock]);

  const buy = () => router.push(`/checkout?buy=${l.id}&qty=${qty}`);
  const add = () => market.addToCart(l, qty);
  const full = inCart >= l.stock;

  return (
    <div className={styles.box}>
      <p className={styles.tags}><span>{CONDITIONS[l.condition]}</span><Link href={`/parts?brand=${encodeURIComponent(l.brand)}&all=1`}>{l.brand}</Link></p>
      <h1>{l.title}</h1>
      <div className={styles.price}>
        <strong>{inr(l.price)}</strong>
        {off > 0 && <p><s>{inr(l.mrp!)}</s><em>You save {inr(off)}</em></p>}
      </div>

      {!l.fits.length ? (
        <p className={`${styles.fit} ${styles.yes}`}><CircleCheck size={20} />Fits any car</p>
      ) : car ? (
        <p className={`${styles.fit} ${fits ? styles.yes : styles.no}`}>
          {fits ? <CircleCheck size={20} /> : <CircleAlert size={20} />}{fits ? 'Fits' : 'Not listed for'} your {car.make} {car.model} {car.year}
        </p>
      ) : (
        <div className={styles.check}><strong>Does it fit your car?</strong><CarPicker label="Check" /></div>
      )}

      {l.stock > 0 ? (
        <>
          <div className={styles.qty}>
            <div role="group" aria-label="Quantity">
              <button onClick={() => setQty(qty - 1)} disabled={qty <= 1} aria-label="One fewer"><Minus size={18} /></button>
              <output aria-live="polite">{qty}</output>
              <button onClick={() => setQty(qty + 1)} disabled={qty >= l.stock} aria-label="One more"><Plus size={18} /></button>
            </div>
            <span className={l.stock <= 5 ? styles.low : 'muted'}>{l.stock === 1 ? 'Last one' : l.stock <= 5 ? `Only ${l.stock} left` : 'In stock'}</span>
          </div>
          <div className={styles.buttons} ref={buttons}>
            <button className="btn" onClick={buy}>Buy now</button>
            <button className="btn ghost" disabled={full} onClick={add}>{full ? 'All in your cart' : 'Add to cart'}</button>
          </div>
          <div role="status">{inCart > 0 && <p className={styles.added}><Check size={18} strokeWidth={3} />{inCart} in your cart<Link className="link" href="/cart">View cart</Link></p>}</div>
        </>
      ) : <p className={styles.fit}>Sold out</p>}

      <ul className={styles.terms}>
        <li><Truck size={21} /><span><strong>{ready ? `Arrives by ${arrival(l.deliveryDays)}` : 'Delivery'}</strong>{l.deliveryFee ? `${inr(l.deliveryFee)} delivery` : 'Free delivery'} from {l.city}</span></li>
        <li><RotateCcw size={21} /><span><strong>{l.returnDays ? `${l.returnDays}-day returns` : 'No returns'}</strong>{l.returnDays ? 'If it doesn’t fit, send it back' : 'Check the fit before you order'}</span></li>
        <li><Banknote size={21} /><span><strong>Cash on delivery</strong>Pay when it arrives</span></li>
      </ul>

      {l.stock > 0 && (
        <div className={`${styles.bar} ${barOn ? styles.barOn : ''}`}>
          <strong>{inr(l.price * qty)}</strong>
          <button className="btn ghost" disabled={full} onClick={add}>Add to cart</button>
          <button className="btn" onClick={buy}>Buy now</button>
        </div>
      )}
    </div>
  );
}
