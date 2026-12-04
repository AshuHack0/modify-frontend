import { categoryName } from '@/data/market/listings';
import type { Car, Condition, Listing } from './types';

export const SORTS = { match: 'Best match', low: 'Price: low to high', high: 'Price: high to low', new: 'Newly listed' } as const;
export const CONDITIONS: Record<Condition, string> = { new: 'New', refurbished: 'Refurbished', used: 'Used' };

export interface Filters {
  q: string;
  cat: string;
  brand: string[];
  cond: string[];
  seller: string;
  min?: number;
  max?: number;
  free: boolean;
  returns: boolean;
  deal: boolean;
  saved: boolean;
  /** Ignore the chosen car and show everything. */
  all: boolean;
  sort: keyof typeof SORTS;
}

const num = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

export function readFilters(p: Pick<URLSearchParams, 'get' | 'getAll'>): Filters {
  const sort = p.get('sort') ?? '';
  return {
    q: p.get('q') ?? '', cat: p.get('cat') ?? '', seller: p.get('seller') ?? '',
    brand: p.getAll('brand'), cond: p.getAll('cond'),
    min: num(p.get('min')), max: num(p.get('max')),
    free: p.get('free') === '1', returns: p.get('returns') === '1', deal: p.get('deal') === '1', saved: p.get('saved') === '1', all: p.get('all') === '1',
    sort: sort in SORTS ? (sort as Filters['sort']) : 'match',
  };
}

export const fitsCar = (l: Pick<Listing, 'fits'>, car: Car) =>
  !l.fits.length || l.fits.some((f) => f.make === car.make && f.model === car.model && car.year >= f.from && car.year <= f.to);

/** Every word must match the start of a word in the listing; a plural also matches its singular. */
function matches(l: Listing, q: string) {
  const text = [l.title, l.brand, l.partNumber, categoryName(l.category), l.seller, ...l.fits.map((f) => `${f.make} ${f.model}`)].join(' ').toLowerCase();
  const words = text.split(/[^a-z0-9.]+/);
  return q.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean).every((t) => words.some((w) => w.startsWith(t) || (t.length > 3 && w.startsWith(t.replace(/s$/, '')))));
}

type Facet = 'cat' | 'brand' | 'cond';

/** `skip` leaves one filter out, so its options can show how many results each would give. */
export function applyFilters(list: Listing[], f: Filters, ctx: { car: Car | null; saved: string[] }, skip?: Facet) {
  return list.filter((l) =>
    (!f.q || matches(l, f.q)) &&
    (skip === 'cat' || !f.cat || l.category === f.cat) &&
    (skip === 'brand' || !f.brand.length || f.brand.includes(l.brand)) &&
    (skip === 'cond' || !f.cond.length || f.cond.includes(l.condition)) &&
    (!f.seller || l.seller === f.seller) &&
    (f.min === undefined || l.price >= f.min) &&
    (f.max === undefined || l.price <= f.max) &&
    (!f.free || l.deliveryFee === 0) &&
    (!f.returns || l.returnDays > 0) &&
    (!f.deal || !!l.mrp) &&
    (!f.saved || ctx.saved.includes(l.id)) &&
    (f.all || !ctx.car || fitsCar(l, ctx.car)));
}

export function sortListings(list: Listing[], sort: Filters['sort']) {
  if (sort === 'match') return list;
  const by = {
    low: (a: Listing, b: Listing) => a.price - b.price,
    high: (a: Listing, b: Listing) => b.price - a.price,
    new: (a: Listing, b: Listing) => b.listedAt.localeCompare(a.listedAt),
  }[sort];
  return [...list].sort(by);
}

export function countBy(list: Listing[], key: 'category' | 'brand' | 'condition') {
  const counts = new Map<string, number>();
  for (const l of list) counts.set(l[key], (counts.get(l[key]) ?? 0) + 1);
  return counts;
}
