'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Upload, X } from 'lucide-react';
import { CARS, years } from '@/data/market/cars';
import { MARKET_CATEGORIES } from '@/data/market/listings';
import { shrinkPhoto } from '@/lib/market/photo';
import { CONDITIONS } from '@/lib/market/search';
import { market, useListings, useMarket, useReady } from '@/lib/market/store';
import type { CategoryKey, Condition, Fit, Listing, Spec } from '@/lib/market/types';
import { ListingCard } from './ListingCard';
import styles from './SellForm.module.css';

const MAX_PHOTOS = 4;
const FIRST = Object.keys(CARS)[0];

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);

const fitFor = (make: string, model = Object.keys(CARS[make])[0]): Fit => ({ make, model, from: CARS[make][model][0], to: CARS[make][model][1] });

export function SellForm() {
  const id = useSearchParams().get('id');
  const ready = useReady();
  const listing = useListings().find((l) => l.mine && l.id === id);
  const last = useMarket().mine[0];
  if (!ready) return null;
  if (id && !listing) return <div className="empty"><h1>This part is no longer listed</h1><Link className="btn" href="/sell">Seller hub</Link></div>;
  return <Form key={id} listing={listing} seller={listing?.seller ?? last?.seller} city={listing?.city ?? last?.city} />;
}

function Form({ listing, seller = '', city = '' }: { listing?: Listing; seller?: string; city?: string }) {
  const router = useRouter();
  const [v, setV] = useState({
    title: listing?.title ?? '', category: listing?.category ?? '', brand: listing?.brand ?? '', partNumber: listing?.partNumber ?? '',
    condition: listing?.condition ?? 'new', description: listing?.description ?? '',
    price: String(listing?.price ?? ''), mrp: String(listing?.mrp ?? ''), stock: String(listing?.stock ?? 1),
    deliveryFee: String(listing?.deliveryFee ?? 0), deliveryDays: String(listing?.deliveryDays ?? 3), returnDays: String(listing?.returnDays ?? 7),
    specs: listing?.specs?.map((s) => s.join(': ')).join('\n') ?? '', inBox: listing?.inBox?.join('\n') ?? '',
    seller, city,
  });
  const [photos, setPhotos] = useState<string[]>(listing?.photos ?? []);
  const [universal, setUniversal] = useState(listing ? !listing.fits.length : false);
  const [fits, setFits] = useState<Fit[]>(listing?.fits.length ? listing.fits : [fitFor(FIRST)]);
  const [error, setError] = useState('');

  const bind = (k: keyof typeof v) => ({
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value }),
  });
  const setFit = (i: number, next: Fit) => setFits(fits.map((f, j) => (j === i ? next : f)));

  async function addPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_PHOTOS - photos.length);
    e.target.value = '';
    setError('');
    try {
      const added = await Promise.all(files.map(shrinkPhoto));
      setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
    } catch {
      setError('That photo could not be read. Use a JPG, PNG or WebP file.');
    }
  }

  const data: Omit<Listing, 'id' | 'listedAt' | 'mine'> = {
    title: v.title.trim(), category: v.category as CategoryKey, brand: v.brand.trim() || 'Unbranded', partNumber: v.partNumber.trim(),
    condition: v.condition as Condition, description: v.description.trim(), price: Number(v.price), mrp: Number(v.mrp) || undefined,
    stock: Number(v.stock), deliveryFee: Number(v.deliveryFee), deliveryDays: Number(v.deliveryDays), returnDays: Number(v.returnDays),
    seller: v.seller.trim(), city: v.city.trim(), photos, fits: universal ? [] : fits,
    specs: lines(v.specs).flatMap((l) => { const [k, ...rest] = l.split(':'); const value = rest.join(':').trim(); return k.trim() && value ? [[k.trim(), value] as Spec] : []; }),
    inBox: lines(v.inBox),
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!photos.length) return setError('Add at least one photo.');
    if (data.mrp && data.mrp <= data.price) return setError('The price before discount must be higher than your price.');
    try {
      const saved = market.saveListing(data, listing?.id);
      router.push(`/sell?listed=${saved}`);
    } catch {
      setError('Your browser storage is full. Remove a photo or an old listing.');
    }
  }

  const whole = { type: 'number', min: 0, step: 1, required: true } as const;

  return (
    <form className={styles.layout} onSubmit={submit}>
      <div className={styles.form}>
        <h1>{listing ? 'Edit your part' : 'List a part'}</h1>

        <section>
          <h2>Photos</h2>
          <div className={styles.photos}>
            {photos.map((p, i) => (
              <div key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt={`Photo ${i + 1}`} />
                <button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}><X size={16} /></button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label><Upload size={22} />Add photos<small>Up to {MAX_PHOTOS}</small><input type="file" accept="image/*" multiple onChange={addPhotos} /></label>
            )}
          </div>
        </section>

        <section>
          <h2>The part</h2>
          <label className="field">Title<input {...bind('title')} required minLength={5} maxLength={90} placeholder="Rear brake shoes, set of 2" /></label>
          <div className={styles.two}>
            <label className="field">Category
              <select {...bind('category')} required><option value="">Choose</option>{MARKET_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
            <label className="field">Condition
              <select {...bind('condition')}>{Object.entries(CONDITIONS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
            </label>
            <label className="field">Brand (optional)<input {...bind('brand')} maxLength={40} /></label>
            <label className="field">Part number (optional)<input {...bind('partNumber')} maxLength={40} /></label>
          </div>
          <label className="field">Description<textarea {...bind('description')} rows={4} required maxLength={2000} placeholder="What's included, any wear, anything to check before fitting" /></label>
          <div className={styles.two}>
            <label className="field">Specs (optional)<textarea {...bind('specs')} rows={4} maxLength={600} placeholder={'Capacity: 45 Ah\nVoltage: 12 V'} /><small>One per line, as name: value</small></label>
            <label className="field">What&apos;s in the box (optional)<textarea {...bind('inBox')} rows={4} maxLength={600} placeholder={'2 brake shoes\nSpring kit'} /><small>One item per line</small></label>
          </div>
        </section>

        <section>
          <h2>Cars it fits</h2>
          <label className={styles.check}><input type="checkbox" checked={universal} onChange={(e) => setUniversal(e.target.checked)} />It fits any car</label>
          {!universal && (
            <>
              {fits.map((f, i) => {
                const range = years(CARS[f.make][f.model]);
                return (
                  <div key={i} className={styles.fit}>
                    <select className="input" aria-label="Make" value={f.make} onChange={(e) => setFit(i, fitFor(e.target.value))}>{Object.keys(CARS).map((m) => <option key={m}>{m}</option>)}</select>
                    <select className="input" aria-label="Model" value={f.model} onChange={(e) => setFit(i, fitFor(f.make, e.target.value))}>{Object.keys(CARS[f.make]).map((m) => <option key={m}>{m}</option>)}</select>
                    <select className="input" aria-label="From year" value={f.from} onChange={(e) => setFit(i, { ...f, from: Number(e.target.value), to: Math.max(f.to, Number(e.target.value)) })}>{range.map((y) => <option key={y}>{y}</option>)}</select>
                    <select className="input" aria-label="To year" value={f.to} onChange={(e) => setFit(i, { ...f, to: Number(e.target.value) })}>{range.filter((y) => y >= f.from).map((y) => <option key={y}>{y}</option>)}</select>
                    <button type="button" disabled={fits.length === 1} onClick={() => setFits(fits.filter((_, j) => j !== i))} aria-label="Remove car"><X size={18} /></button>
                  </div>
                );
              })}
              <button type="button" className={`btn ghost small ${styles.add}`} onClick={() => setFits([...fits, fitFor(FIRST)])}><Plus size={16} />Add another car</button>
            </>
          )}
        </section>

        <section>
          <h2>Price and delivery</h2>
          <div className={styles.three}>
            <label className="field">Price (₹)<input {...bind('price')} {...whole} min={1} max={10000000} /></label>
            <label className="field">Before discount (₹)<input {...bind('mrp')} {...whole} required={false} /><small>Optional</small></label>
            <label className="field">How many<input {...bind('stock')} {...whole} min={listing ? 0 : 1} max={9999} /></label>
            <label className="field">Delivery fee (₹)<input {...bind('deliveryFee')} {...whole} /><small>0 means free</small></label>
            <label className="field">Delivery time (days)<input {...bind('deliveryDays')} {...whole} min={1} max={60} /></label>
            <label className="field">Returns (days)<input {...bind('returnDays')} {...whole} max={90} /><small>0 means no returns</small></label>
          </div>
        </section>

        <section>
          <h2>Your shop</h2>
          <div className={styles.two}>
            <label className="field">Shop or seller name<input {...bind('seller')} required minLength={2} maxLength={60} /></label>
            <label className="field">City<input {...bind('city')} required maxLength={60} /></label>
          </div>
        </section>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn">{listing ? 'Save changes' : 'Put it on sale'}</button>
      </div>

      <aside className={styles.preview}>
        <p className="muted">How buyers see it</p>
        <ListingCard preview listing={{ ...data, title: data.title || 'Your part title', stock: data.stock || 1, id: 'preview', listedAt: '' }} />
      </aside>
    </form>
  );
}
