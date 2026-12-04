export type CategoryKey =
  | 'brakes' | 'suspension' | 'filters' | 'electrical' | 'wheels' | 'clutch' | 'cooling' | 'exterior';

export type Condition = 'new' | 'refurbished' | 'used';

export type Spec = [name: string, value: string];
export type GuideKey =
  | 'pads' | 'disc' | 'shoes' | 'suspension' | 'oil' | 'air' | 'plugs' | 'battery'
  | 'wheel' | 'tyre' | 'clutch' | 'radiator' | 'body' | 'tip' | 'roof';
export interface Guide { level: string; time: string; tools: string[]; steps: string[]; note?: string }

/** A car the part fits. `to` is inclusive. */
export interface Fit { make: string; model: string; from: number; to: number }
export interface Car { make: string; model: string; year: number }

export interface Listing {
  id: string;
  title: string;
  category: CategoryKey;
  brand: string;
  partNumber: string;
  condition: Condition;
  /** INR */
  price: number;
  /** Price before discount, if any. */
  mrp?: number;
  stock: number;
  seller: string;
  city: string;
  photos: string[];
  description: string;
  specs?: Spec[];
  inBox?: string[];
  guide?: GuideKey;
  /** Empty = universal, fits any car. */
  fits: Fit[];
  deliveryFee: number;
  deliveryDays: number;
  /** 0 = no returns. */
  returnDays: number;
  /** ISO date. */
  listedAt: string;
  /** Listed from this browser's seller account. */
  mine?: boolean;
}

export interface CartLine { id: string; qty: number }

export type OrderStatus = 'placed' | 'shipped' | 'delivered';
export interface OrderLine { id: string; title: string; photo: string; price: number; deliveryFee: number; qty: number; seller: string; mine: boolean; status: OrderStatus }
export interface Order {
  id: string;
  placedAt: string;
  lines: OrderLine[];
  total: number;
  address: { name: string; phone: string; line: string; city: string; pincode: string };
}
