'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { LISTINGS } from '@/data/market/listings';
import type { Car, CartLine, Listing, Order, OrderStatus } from './types';

/**
 * Marketplace state, kept in this browser until the API has listings, accounts and orders.
 * Components only use the hooks and `market` actions below, so the API can replace this file.
 */
interface State {
  car: Car | null;
  cart: CartLine[];
  saved: string[];
  /** Listings created from the seller hub. */
  mine: Listing[];
  orders: Order[];
  /** Units sold per listing, taken off the stock. */
  sold: Record<string, number>;
}

const KEY = 'modified:market:v1';
const EMPTY: State = { car: null, cart: [], saved: [], mine: [], orders: [], sold: {} };

let state: State | undefined;
const listeners = new Set<() => void>();

function read(): State {
  if (!state) {
    try {
      state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    } catch {
      state = EMPTY;
    }
  }
  return state!;
}

/** Throws if the browser's storage is full, and then changes nothing. */
function write(patch: Partial<State>) {
  const next = { ...read(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const useMarket = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** False during server render and hydration: wait for it before saying something "does not exist". */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

const withStock = (s: State) => [...s.mine, ...LISTINGS].map((l) => (s.sold[l.id] ? { ...l, stock: Math.max(0, l.stock - s.sold[l.id]) } : l));

/** Everything on sale, newest seller listings first. */
export function useListings(): Listing[] {
  const s = useMarket();
  return useMemo(() => withStock(s), [s]);
}

export const inr = (n: number) => (n === 0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`);

export function cartTotals(lines: { listing: Pick<Listing, 'price' | 'deliveryFee'>; qty: number }[]) {
  const items = lines.reduce((sum, l) => sum + l.listing.price * l.qty, 0);
  const delivery = lines.reduce((sum, l) => sum + (l.qty ? l.listing.deliveryFee : 0), 0);
  return { items, delivery, total: items + delivery };
}

/** Cart lines with their listing; qty is cut to what is left, so 0 means sold out. */
export const resolveCart = (cart: CartLine[], listings: Listing[]) =>
  cart.flatMap((c) => {
    const listing = listings.find((l) => l.id === c.id);
    return listing ? [{ listing, qty: Math.min(c.qty, listing.stock) }] : [];
  });

const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const market = {
  setCar: (car: Car | null) => write({ car }),
  toggleSaved(id: string) {
    const { saved } = read();
    write({ saved: saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id] });
  },
  addToCart(listing: Listing, qty: number) {
    const { cart } = read();
    const line = cart.find((c) => c.id === listing.id);
    const total = Math.min((line?.qty ?? 0) + qty, listing.stock);
    write({ cart: [...cart.filter((c) => c !== line), { id: listing.id, qty: total }] });
  },
  /** 0 removes the line. */
  setQty(id: string, qty: number) {
    const { cart } = read();
    write({ cart: qty ? cart.map((c) => (c.id === id ? { id, qty } : c)) : cart.filter((c) => c.id !== id) });
  },
  saveListing(data: Omit<Listing, 'id' | 'listedAt' | 'mine'>, id?: string) {
    const { mine } = read();
    const old = mine.find((l) => l.id === id);
    const listing: Listing = { ...data, id: old?.id ?? newId('s'), listedAt: old?.listedAt ?? new Date().toISOString(), mine: true };
    if (!old) write({ mine: [listing, ...mine] });
    // The seller typed the stock left now, so earlier sales no longer count against it.
    else write({ mine: mine.map((l) => (l === old ? listing : l)), sold: { ...read().sold, [old.id]: 0 } });
    return listing.id;
  },
  removeListing(id: string) {
    const s = read();
    write({ mine: s.mine.filter((l) => l.id !== id), cart: s.cart.filter((c) => c.id !== id), saved: s.saved.filter((x) => x !== id) });
  },
  /** `buyNow` orders that one part and leaves the cart alone. */
  placeOrder(address: Order['address'], buyNow?: CartLine) {
    const s = read();
    const stock = new Map(withStock(s).map((l) => [l.id, l]));
    const lines = (buyNow ? [buyNow] : s.cart).flatMap((c) => {
      const l = stock.get(c.id);
      const qty = Math.min(c.qty, l?.stock ?? 0);
      return l && qty ? [{ id: l.id, title: l.title, photo: l.photos[0], price: l.price, deliveryFee: l.deliveryFee, qty, seller: l.seller, mine: !!l.mine, status: 'placed' as const }] : [];
    });
    if (!lines.length) return null;
    const order: Order = {
      id: newId('M').toUpperCase(), placedAt: new Date().toISOString(), lines, address,
      total: cartTotals(lines.map((l) => ({ listing: l, qty: l.qty }))).total,
    };
    const sold = { ...s.sold };
    for (const l of lines) sold[l.id] = (sold[l.id] ?? 0) + l.qty;
    write({ orders: [order, ...s.orders], cart: buyNow ? s.cart : [], sold });
    return order.id;
  },
  setLineStatus(orderId: string, lineId: string, status: OrderStatus) {
    write({
      orders: read().orders.map((o) => (o.id === orderId ? { ...o, lines: o.lines.map((l) => (l.id === lineId ? { ...l, status } : l)) } : o)),
    });
  },
};
