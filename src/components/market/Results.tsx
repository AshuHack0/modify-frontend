'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { MARKET_CATEGORIES, categoryName } from '@/data/market/listings';
import { CONDITIONS, SORTS, applyFilters, countBy, readFilters, sortListings } from '@/lib/market/search';
import { inr, useListings, useMarket } from '@/lib/market/store';
import type { CategoryKey, Condition } from '@/lib/market/types';
import { CarPicker } from './CarPicker';
import { ListingGrid } from './ListingCard';
import styles from './Results.module.css';

const PRICE_BANDS: [string, string, string][] = [['Under ₹1,000', '', '999'], ['₹1,000 to ₹5,000', '1000', '5000'], ['Over ₹5,000', '5001', '']];
const TOGGLES = [['free', 'Free delivery'], ['returns', 'Returns accepted'], ['deal', 'Price drops'], ['saved', 'Saved by me']] as const;

export function Results() {
  const params = useSearchParams();
  const router = useRouter();
  const listings = useListings();
  const { car, saved } = useMarket();
  const [open, setOpen] = useState(false);

  const f = readFilters(params);
  const ctx = { car, saved };
  const found = sortListings(applyFilters(listings, f, ctx), f.sort);
  const byCat = countBy(applyFilters(listings, f, ctx, 'cat'), 'category');
  const byBrand = countBy(applyFilters(listings, f, ctx, 'brand'), 'brand');
  const byCond = countBy(applyFilters(listings, f, ctx, 'cond'), 'condition');
  // A ticked option stays visible at 0, so it can always be unticked.
  const brands = Array.from(new Set([...Array.from(byBrand.keys()), ...f.brand])).sort();

  const go = (next: URLSearchParams) => router.replace(`/parts?${next}`, { scroll: false });
  function set(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(values)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    go(next);
  }
  function toggle(key: 'brand' | 'cond', value: string) {
    const next = new URLSearchParams(params);
    const rest = next.getAll(key).filter((v) => v !== value);
    const had = rest.length < next.getAll(key).length;
    next.delete(key);
    (had ? rest : [...rest, value]).forEach((v) => next.append(key, v));
    go(next);
  }

  const chips: [string, () => void][] = [
    ...(f.q ? [[`“${f.q}”`, () => set({ q: '' })] as [string, () => void]] : []),
    ...(f.seller ? [[f.seller, () => set({ seller: '' })] as [string, () => void]] : []),
    ...f.brand.map((b): [string, () => void] => [b, () => toggle('brand', b)]),
    ...f.cond.map((c): [string, () => void] => [CONDITIONS[c as Condition] ?? c, () => toggle('cond', c)]),
    ...(f.min !== undefined || f.max !== undefined
      ? [[f.max === undefined ? `From ${inr(f.min!)}` : `${inr(f.min ?? 1)} to ${inr(f.max)}`, () => set({ min: '', max: '' })] as [string, () => void]]
      : []),
    ...TOGGLES.filter(([k]) => f[k]).map(([k, label]): [string, () => void] => [label, () => set({ [k]: '' })]),
  ];
  const known = MARKET_CATEGORIES.some((c) => c.id === f.cat);
  const title = known ? categoryName(f.cat as CategoryKey) : f.saved ? 'Saved parts' : 'All parts';

  return (
    <div className={styles.layout}>
      <aside className={`${styles.filters} ${open ? styles.open : ''}`} aria-label="Filters" id="filters">
        <section>
          <h3>Category</h3>
          <ul>
            <li><button aria-pressed={!f.cat} onClick={() => set({ cat: '' })}>All parts</button></li>
            {MARKET_CATEGORIES.map((c) => (
              <li key={c.id}>
                <button aria-pressed={f.cat === c.id} onClick={() => set({ cat: c.id })}>{c.name} <small>{byCat.get(c.id) ?? 0}</small></button>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Price</h3>
          {PRICE_BANDS.map(([label, min, max]) => (
            <label key={label}>
              <input type="radio" name="band" checked={(params.get('min') ?? '') === min && (params.get('max') ?? '') === max} onChange={() => set({ min, max })} />{label}
            </label>
          ))}
          <form
            key={`${f.min}-${f.max}`}
            className={styles.range}
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              set({ min: String(d.get('min')), max: String(d.get('max')) });
            }}
          >
            <input className="input" name="min" type="number" min={0} defaultValue={f.min} placeholder="Min ₹" aria-label="Minimum price" />
            <input className="input" name="max" type="number" min={0} defaultValue={f.max} placeholder="Max ₹" aria-label="Maximum price" />
            <button className="btn ghost small">Go</button>
          </form>
        </section>
        <section>
          <h3>Condition</h3>
          {(Object.keys(CONDITIONS) as Condition[]).map((c) => (
            <label key={c}><input type="checkbox" checked={f.cond.includes(c)} onChange={() => toggle('cond', c)} />{CONDITIONS[c]} <small>{byCond.get(c) ?? 0}</small></label>
          ))}
        </section>
        <section>
          <h3>Part brand</h3>
          {brands.map((b) => (
            <label key={b}><input type="checkbox" checked={f.brand.includes(b)} onChange={() => toggle('brand', b)} />{b} <small>{byBrand.get(b) ?? 0}</small></label>
          ))}
        </section>
        <section>
          <h3>Show only</h3>
          {TOGGLES.map(([k, label]) => (
            <label key={k}><input type="checkbox" checked={f[k]} onChange={() => set({ [k]: f[k] ? '' : '1' })} />{label}</label>
          ))}
        </section>
        <button className={`btn ${styles.done}`} onClick={() => setOpen(false)}>Show {found.length} parts</button>
      </aside>

      <div className={styles.results}>
        {car ? (
          <label className={styles.fit}>
            <input type="checkbox" checked={!f.all} onChange={() => set({ all: f.all ? '' : '1' })} />
            Only show parts that fit my {car.make} {car.model} {car.year}
          </label>
        ) : (
          <div className={styles.finder}>
            <div><h2>Find parts that fit</h2><p className="muted">Add your car and we&apos;ll hide everything that doesn&apos;t.</p></div>
            <CarPicker label="Add car" />
          </div>
        )}
        <div className={styles.head}>
          <h1>{title}</h1>
          <span className="muted" role="status">{found.length} {found.length === 1 ? 'part' : 'parts'}</span>
          <button className={`btn ghost small ${styles.toggle}`} onClick={() => setOpen(true)} aria-expanded={open} aria-controls="filters"><SlidersHorizontal size={16} />Filters</button>
          <select className="input" value={f.sort} onChange={(e) => set({ sort: e.target.value === 'match' ? '' : e.target.value })} aria-label="Sort by">
            {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
        {chips.length > 0 && (
          <div className={styles.chips}>
            {chips.map(([label, clear]) => <button key={label} onClick={clear} aria-label={`Remove filter: ${label}`}>{label}<X size={14} /></button>)}
            <Link href={f.cat ? `/parts?cat=${f.cat}` : '/parts'} scroll={false} className="link">Clear all</Link>
          </div>
        )}
        {found.length ? <ListingGrid listings={found} /> : (
          <div className="empty">
            <h2>No parts match</h2>
            <p className="muted">{car && !f.all ? `Nothing here is listed for your ${car.model}. ` : ''}Try removing a filter.</p>
            {car && !f.all && <button className="btn" onClick={() => set({ all: '1' })}>Show parts for any car</button>}
          </div>
        )}
      </div>
    </div>
  );
}
