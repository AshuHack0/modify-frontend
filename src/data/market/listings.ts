import { detailsFor } from './details';
import type { CategoryKey, Condition, Fit, Listing } from '@/lib/market/types';

export const MARKET_CATEGORIES: { id: CategoryKey; name: string; hint: string; photo: string }[] = [
  { id: 'brakes', name: 'Brakes', hint: 'Pads, discs, shoes', photo: 'brake-disc' },
  { id: 'suspension', name: 'Suspension', hint: 'Shocks, springs', photo: 'shock' },
  { id: 'filters', name: 'Engine & filters', hint: 'Oil and air filters, plugs', photo: 'oil-filter' },
  { id: 'wheels', name: 'Wheels & tyres', hint: 'Alloys, tyres', photo: 'wheel-mesh' },
  { id: 'electrical', name: 'Batteries', hint: '12 V batteries', photo: 'battery' },
  { id: 'clutch', name: 'Clutch', hint: 'Plates and kits', photo: 'clutch' },
  { id: 'cooling', name: 'Cooling', hint: 'Radiators', photo: 'radiator' },
  { id: 'exterior', name: 'Exterior', hint: 'Wings, exhaust tips, roof boxes', photo: 'wing' },
];

export const categoryName = (id: CategoryKey) => MARKET_CATEGORIES.find((c) => c.id === id)!.name;
export const img = (key: string) => `/market/${key}.webp`;

const f = (make: string, model: string, from: number, to: number): Fit => ({ make, model, from, to });
const SWIFT = f('Maruti Suzuki', 'Swift', 2011, 2026), BALENO = f('Maruti Suzuki', 'Baleno', 2015, 2026), WAGONR = f('Maruti Suzuki', 'Wagon R', 2010, 2026);
const BREZZA = f('Maruti Suzuki', 'Brezza', 2016, 2026), I20 = f('Hyundai', 'i20', 2014, 2026), CRETA = f('Hyundai', 'Creta', 2015, 2026);
const VENUE = f('Hyundai', 'Venue', 2019, 2026), VERNA = f('Hyundai', 'Verna', 2011, 2026), NEXON = f('Tata', 'Nexon', 2017, 2026);
const HARRIER = f('Tata', 'Harrier', 2019, 2026), TIAGO = f('Tata', 'Tiago', 2016, 2026), PUNCH = f('Tata', 'Punch', 2021, 2026);
const SCORPIO = f('Mahindra', 'Scorpio', 2014, 2026), THAR = f('Mahindra', 'Thar', 2020, 2026), XUV = f('Mahindra', 'XUV700', 2021, 2026);
const CITY = f('Honda', 'City', 2014, 2026), AMAZE = f('Honda', 'Amaze', 2013, 2026), INNOVA = f('Toyota', 'Innova Crysta', 2016, 2026);
const FORTUNER = f('Toyota', 'Fortuner', 2016, 2026), POLO = f('Volkswagen', 'Polo', 2010, 2022), BMW3 = f('BMW', '3 Series', 2012, 2026);
const X5 = f('BMW', 'X5', 2014, 2026), CCLASS = f('Mercedes-Benz', 'C-Class', 2014, 2026), GLC = f('Mercedes-Benz', 'GLC', 2016, 2026);

const SELLERS: Record<string, string> = {
  'Karol Bagh Auto Spares': 'Delhi', 'Deccan Brake House': 'Hyderabad', 'Southline Motors': 'Chennai',
  'Garage 47': 'Pune', 'Western Wheel Co.': 'Mumbai', 'Second Gear Salvage': 'Bengaluru',
};

type Row = [
  title: string, photo: string, category: CategoryKey, brand: string, condition: Condition, price: number, mrp: number,
  stock: number, seller: keyof typeof SELLERS, fits: Fit[], deliveryFee: number, deliveryDays: number, returnDays: number, description: string,
];

/** Invented sellers, part brands and prices. Car names only say what a part fits. */
const ROWS: Row[] = [
  ['Front brake pads, ceramic, set of 4', 'brake-pads', 'brakes', 'Torvex', 'new', 1849, 2400, 34, 'Deccan Brake House', [SWIFT, BALENO, WAGONR], 0, 2, 10, 'Low-dust ceramic compound with chamfered edges. One axle set: four pads with shims fitted.'],
  ['Front brake pads, semi-metallic, set of 4', 'brake-pads-black', 'brakes', 'Kairo', 'new', 1290, 0, 60, 'Karol Bagh Auto Spares', [I20, VERNA, VENUE], 60, 3, 7, 'Everyday semi-metallic pads for city and highway use. One axle set.'],
  ['Heavy-duty front brake pads, set of 4', 'brake-pads', 'brakes', 'Torvex', 'new', 3650, 4200, 18, 'Deccan Brake House', [SCORPIO, FORTUNER, INNOVA], 0, 2, 10, 'High-friction compound for heavier SUVs and towing. One axle set with wear indicators.'],
  ['Drilled brake disc, 280 mm, single', 'brake-disc', 'brakes', 'Rotaro', 'new', 4290, 4990, 12, 'Garage 47', [CRETA, VENUE, I20], 0, 3, 10, 'Cross-drilled, ventilated disc with an anti-rust coating on the hat. Sold singly; replace discs in pairs.'],
  ['Ventilated brake discs, 256 mm, pair', 'brake-disc-plain', 'brakes', 'Kairo', 'new', 3980, 0, 22, 'Karol Bagh Auto Spares', [SWIFT, BALENO, BREZZA], 120, 3, 7, 'Plain ventilated front discs, balanced and ready to fit. Price is for two.'],
  ['Rear brake shoes, set of 2', 'brake-shoes', 'brakes', 'Kairo', 'new', 890, 1150, 75, 'Karol Bagh Auto Spares', [SWIFT, WAGONR, TIAGO, AMAZE], 60, 3, 7, 'Bonded-lining drum brake shoes for one rear wheel. Order two sets for the full axle.'],
  ['Rear brake shoes, refurbished, set of 2', 'brake-shoes', 'brakes', 'Reline', 'refurbished', 520, 0, 9, 'Second Gear Salvage', [SCORPIO, THAR], 80, 5, 0, 'Original shoes stripped and relined with new friction material.'],
  ['Performance brake disc, 330 mm, single', 'brake-disc', 'brakes', 'Rotaro', 'new', 11900, 13500, 6, 'Garage 47', [BMW3, CCLASS], 0, 4, 10, 'Cross-drilled front disc for larger sport calipers. Check your current disc diameter before ordering.'],

  ['Adjustable coilover shocks, pair', 'shock', 'suspension', 'Vireo', 'new', 24500, 28900, 7, 'Garage 47', [POLO, SWIFT, I20], 0, 4, 10, 'Height-adjustable front coilovers with top mounts. Wheel alignment needed after fitting.'],
  ['Front shock absorbers with springs, pair', 'shock', 'suspension', 'Kairo', 'new', 8900, 0, 15, 'Southline Motors', [NEXON, HARRIER, PUNCH], 250, 4, 7, 'Complete front assemblies, so no spring compressor is needed.'],
  ['Rear coil springs, standard height, pair', 'springs', 'suspension', 'Vireo', 'new', 3250, 3800, 20, 'Southline Motors', [INNOVA, FORTUNER], 180, 4, 10, 'Powder-coated replacement springs at factory ride height.'],
  ['Front coil springs, used, pair', 'springs', 'suspension', 'Original', 'used', 1400, 0, 1, 'Second Gear Salvage', [CITY, AMAZE], 180, 5, 0, 'Removed from a 2018 car with 41,000 km. No cracks; light surface rust.'],

  ['Spin-on oil filter, pack of 2', 'oil-filter', 'filters', 'Purela', 'new', 540, 680, 140, 'Southline Motors', [SWIFT, BALENO, BREZZA, WAGONR], 0, 2, 10, 'Anti-drain valve keeps oil in the filter for cleaner cold starts.'],
  ['Spin-on oil filter for diesel engines, pack of 2', 'oil-filter', 'filters', 'Purela', 'new', 860, 0, 80, 'Southline Motors', [SCORPIO, THAR, XUV, HARRIER], 0, 2, 10, 'High-capacity filter for longer diesel service intervals.'],
  ['Engine air filter panel', 'air-filter', 'filters', 'Purela', 'new', 420, 550, 95, 'Southline Motors', [CRETA, VENUE, VERNA, I20], 50, 2, 10, 'Pleated paper element with a moulded rubber seal.'],
  ['Engine air filter panel, high-flow', 'air-filter', 'filters', 'Vireo', 'new', 2950, 3400, 14, 'Garage 47', [BMW3, X5, CCLASS, GLC], 0, 4, 10, 'Washable high-flow element in the factory size.'],
  ['Iridium spark plugs, set of 4', 'spark-plugs', 'filters', 'Voltara', 'new', 2180, 2600, 48, 'Karol Bagh Auto Spares', [SWIFT, BALENO, CITY, AMAZE, I20], 0, 2, 7, 'Fine-wire iridium tips, pre-gapped to 1.0 mm.'],

  ['12 V 45 Ah battery, 48-month warranty', 'battery', 'electrical', 'Voltara', 'new', 4850, 5600, 25, 'Karol Bagh Auto Spares', [SWIFT, WAGONR, TIAGO, I20, AMAZE], 0, 1, 7, 'Maintenance-free and delivered charged.'],
  ['12 V 70 Ah battery for diesel SUVs', 'battery', 'electrical', 'Voltara', 'new', 8200, 9100, 11, 'Karol Bagh Auto Spares', [SCORPIO, HARRIER, INNOVA, FORTUNER, XUV], 0, 1, 7, 'High cranking power for diesel engines. Delivered charged.'],
  ['12 V 45 Ah battery, reconditioned', 'battery', 'electrical', 'Reline', 'refurbished', 2300, 0, 5, 'Second Gear Salvage', [SWIFT, WAGONR, TIAGO], 150, 4, 3, 'Tested above 85% of rated capacity. Six-month seller warranty.'],

  ['16-inch Y-spoke alloy wheel with tyre', 'wheel-y', 'wheels', 'Western', 'new', 9800, 11500, 16, 'Western Wheel Co.', [SWIFT, BALENO, I20, POLO], 350, 5, 10, 'Silver cast alloy, fitted with a tyre and balanced. Price is per wheel.'],
  ['18-inch cross-spoke alloy wheel with tyre, bronze', 'wheel-mesh', 'wheels', 'Western', 'new', 18900, 21000, 8, 'Western Wheel Co.', [CRETA, HARRIER, XUV, BMW3], 350, 5, 10, 'Flow-formed, satin bronze. Fitted with a tyre and balanced. Price is per wheel.'],
  ['19-inch multi-spoke alloy wheel with tyre', 'wheel-multi', 'wheels', 'Western', 'used', 14500, 0, 4, 'Second Gear Salvage', [BMW3, CCLASS, GLC], 400, 6, 0, 'Light kerb marks on one spoke. Tyre has about 5 mm of tread. Price is per wheel.'],
  ['All-terrain tyre 235/65 R17', 'tyre', 'wheels', 'Gravelo', 'new', 10400, 11900, 28, 'Western Wheel Co.', [HARRIER, SCORPIO, XUV, CRETA], 0, 4, 10, 'Deep shoulder blocks for gravel and mud, still quiet on the highway.'],
  ['All-terrain tyre 255/65 R18', 'tyre', 'wheels', 'Gravelo', 'new', 13200, 0, 20, 'Western Wheel Co.', [THAR, FORTUNER], 0, 4, 10, 'Reinforced sidewall for off-road use.'],

  ['Clutch plate, 190 mm', 'clutch', 'clutch', 'Kairo', 'new', 1950, 2300, 26, 'Deccan Brake House', [SWIFT, WAGONR, BALENO], 80, 3, 7, 'Organic facing with six damper springs.'],
  ['Clutch plate, 240 mm, heavy duty', 'clutch', 'clutch', 'Torvex', 'new', 4100, 4750, 13, 'Deccan Brake House', [SCORPIO, THAR, INNOVA], 0, 3, 10, 'For diesel SUVs and loaded driving.'],

  ['Aluminium radiator with plastic tanks', 'radiator', 'cooling', 'Frosta', 'new', 5200, 6100, 10, 'Southline Motors', [CITY, AMAZE, VERNA], 200, 4, 10, 'Brazed aluminium core, pressure tested before dispatch.'],
  ['Radiator, used, pressure tested', 'radiator', 'cooling', 'Original', 'used', 2400, 0, 1, 'Second Gear Salvage', [NEXON, TIAGO], 200, 5, 3, 'Removed from a 2021 car. A few bent fins; no leaks.'],

  ['GT rear wing, gloss black', 'wing', 'exterior', 'Vireo', 'new', 14800, 17500, 5, 'Garage 47', [], 400, 6, 7, 'Universal aluminium-mount wing. Needs drilling. Check local rules before road use.'],
  ['Exhaust tip, burnt titanium finish', 'exhaust', 'exterior', 'Vireo', 'new', 1650, 1990, 40, 'Garage 47', [], 0, 3, 7, 'Clamp-on stainless tip for pipes up to 63 mm.'],
  ['Front lip splitter', 'bumper', 'exterior', 'Vireo', 'new', 6900, 0, 9, 'Garage 47', [BMW3], 300, 6, 7, 'Bolts under the factory bumper. Supplied unpainted in matt black.'],
  ['Roof box, 400 litres', 'roof-box', 'exterior', 'Western', 'new', 19500, 22900, 6, 'Western Wheel Co.', [], 500, 6, 10, 'Opens from both sides and locks. Needs roof bars.'],
];

/** Parts whose close-up render shows too little to be useful. */
const NO_CLOSE_UP = ['brake-shoes', 'bumper', 'roof-box', 'tyre', 'wheel-y', 'wheel-mesh', 'wheel-multi'];

export const LISTINGS: Listing[] = ROWS.map(
  ([title, photo, category, brand, condition, price, mrp, stock, seller, fits, deliveryFee, deliveryDays, returnDays, description], i) => ({
    id: `p${101 + i}`,
    title, category, brand, condition, price, stock, seller, fits, deliveryFee, deliveryDays, returnDays, description,
    mrp: mrp || undefined,
    city: SELLERS[seller],
    partNumber: `${brand.slice(0, 2).toUpperCase()}-${4100 + i * 37}`,
    photos: ['', '-2', ...(NO_CLOSE_UP.includes(photo) ? [] : ['-3'])].map((angle) => img(photo + angle)),
    ...detailsFor(`p${101 + i}`),
    listedAt: new Date(Date.UTC(2026, 10, 30 - ((i * 7) % 29))).toISOString(),
  }),
);
