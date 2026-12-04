import type { Guide, GuideKey, Spec } from '@/lib/market/types';

/**
 * Extra detail for the demo listings, by id: specs ("Name: value; ..."), what's in the box, fitting guide.
 * The first specs are shown large on the product page, so lead with what decides the purchase.
 */
const ROWS: Record<string, [specs: string, box: string, guide: GuideKey]> = {
  p101: ['Material: Ceramic; Axle: Front; Pads: 4; Shims: Fitted; Edges: Chamfered', '4 front brake pads; Shims, already fitted', 'pads'],
  p102: ['Material: Semi-metallic; Axle: Front; Pads: 4', '4 front brake pads', 'pads'],
  p103: ['Material: High friction; Axle: Front; Pads: 4; Wear indicators: Yes', '4 front brake pads; Wear indicators', 'pads'],
  p104: ['Diameter: 280 mm; Type: Ventilated; Face: Drilled; Sold as: Single disc; Hat: Anti-rust coated', '1 brake disc', 'disc'],
  p105: ['Diameter: 256 mm; Type: Ventilated; Face: Plain; Sold as: Pair; Axle: Front', '2 brake discs', 'disc'],
  p106: ['Axle: Rear; Shoes: 2; Lining: Bonded; Covers: One wheel', '2 brake shoes', 'shoes'],
  p107: ['Axle: Rear; Shoes: 2; Lining: New; Covers: One wheel', '2 relined brake shoes', 'shoes'],
  p108: ['Diameter: 330 mm; Face: Drilled; Axle: Front; Sold as: Single disc', '1 brake disc', 'disc'],
  p109: ['Height: Adjustable; Axle: Front; Sold as: Pair; Top mounts: Included', '2 coilovers; 2 top mounts', 'suspension'],
  p110: ['Assembly: Complete; Axle: Front; Sold as: Pair; Springs: Fitted', '2 shock absorbers with springs fitted', 'suspension'],
  p111: ['Height: Standard; Axle: Rear; Sold as: Pair; Finish: Powder coated', '2 coil springs', 'suspension'],
  p112: ['Driven: 41,000 km; Axle: Front; Sold as: Pair; From: 2018 car', '2 coil springs', 'suspension'],
  p113: ['Pack: 2 filters; Type: Spin-on; Valve: Anti-drain', '2 oil filters', 'oil'],
  p114: ['Pack: 2 filters; Type: Spin-on; Engine: Diesel', '2 oil filters', 'oil'],
  p115: ['Element: Pleated paper; Type: Panel; Seal: Moulded rubber', '1 air filter', 'air'],
  p116: ['Flow: High; Type: Panel; Washable: Yes; Size: Factory', '1 air filter', 'air'],
  p117: ['Tip: Iridium; Gap: 1.0 mm; Pack: 4 plugs', '4 spark plugs, pre-gapped', 'plugs'],
  p118: ['Capacity: 45 Ah; Voltage: 12 V; Warranty: 48 months; Maintenance: None; Delivered: Charged', '1 battery, charged; Warranty card', 'battery'],
  p119: ['Capacity: 70 Ah; Voltage: 12 V; Engine: Diesel; Delivered: Charged', '1 battery, charged', 'battery'],
  p120: ['Capacity: 45 Ah; Voltage: 12 V; Warranty: 6 months; Tested at: Over 85%', '1 reconditioned battery', 'battery'],
  p121: ['Size: 16 inch; Tyre: Fitted; Finish: Silver; Construction: Cast alloy; Sold as: Single wheel', '1 alloy wheel with tyre, balanced', 'wheel'],
  p122: ['Size: 18 inch; Tyre: Fitted; Finish: Satin bronze; Construction: Flow-formed; Sold as: Single wheel', '1 alloy wheel with tyre, balanced', 'wheel'],
  p123: ['Size: 19 inch; Tread left: 5 mm; Tyre: Fitted; Marks: Light kerb marks; Sold as: Single wheel', '1 used alloy wheel with tyre', 'wheel'],
  p124: ['Size: 235/65 R17; Terrain: All-terrain; Sold as: Single tyre', '1 tyre', 'tyre'],
  p125: ['Size: 255/65 R18; Terrain: All-terrain; Sidewall: Reinforced; Sold as: Single tyre', '1 tyre', 'tyre'],
  p126: ['Diameter: 190 mm; Facing: Organic; Springs: 6', '1 clutch plate', 'clutch'],
  p127: ['Diameter: 240 mm; Duty: Heavy; Engine: Diesel', '1 clutch plate', 'clutch'],
  p128: ['Core: Aluminium; Tanks: Plastic; Tested: Under pressure', '1 radiator', 'radiator'],
  p129: ['Leaks: None; Tested: Under pressure; From: 2021 car; Fins: A few bent', '1 used radiator', 'radiator'],
  p130: ['Finish: Gloss black; Mounts: Aluminium; Fitting: Drilled', '1 rear wing; 2 mounts', 'body'],
  p131: ['Fits pipes: Up to 63 mm; Steel: Stainless; Fitting: Clamp-on', '1 exhaust tip', 'tip'],
  p132: ['Finish: Matt black; Fitting: Bolt-on; Paint: Not painted', '1 front lip', 'body'],
  p133: ['Space: 400 litres; Opens: Both sides; Lock: Yes; Roof bars: Not included', '1 roof box', 'roof'],
};

const list = (s: string) => s.split('; ');

export function detailsFor(id: string) {
  const [specs, box, guide] = ROWS[id];
  return { specs: list(specs).map((s) => s.split(': ') as Spec), inBox: list(box), guide };
}

export const GUIDES: Record<GuideKey, Guide> = {
  pads: {
    level: 'Some experience', time: '1 to 2 hours', tools: ['Jack and axle stands', 'Wheel brace', 'Socket set', 'C-clamp'],
    steps: ['Loosen the wheel nuts, lift the car onto axle stands and take the wheel off.', 'Undo the lower caliper bolt, swing the caliper up and slide the old pads out.', 'Push the piston back, fit the new pads and bolt the caliper down.', 'Pump the pedal until it feels firm before you drive. Brake gently for the first 200 km.'],
    note: 'If you haven’t worked on brakes before, have a garage fit these.',
  },
  disc: {
    level: 'Some experience', time: '2 hours', tools: ['Jack and axle stands', 'Socket set', 'Brake cleaner', 'Wire brush'],
    steps: ['Lift the car onto axle stands, take the wheel off, then unbolt the caliper and hang it up. Never let it hang by the hose.', 'Pull the old disc off and brush the hub clean.', 'Wipe the new disc with brake cleaner, fit it, and refit the caliper with new pads.', 'Pump the pedal until it feels firm before you drive.'],
    note: 'Replace discs in pairs. If you haven’t worked on brakes before, have a garage fit these.',
  },
  shoes: {
    level: 'Experienced', time: '2 to 3 hours', tools: ['Jack and axle stands', 'Spring pliers', 'Socket set', 'Brake cleaner'],
    steps: ['Chock the front wheels, release the handbrake, and take off the rear wheel and drum.', 'Take a photo of the springs before you touch them.', 'Swap the shoes on one side at a time, so the other side shows you how it goes.', 'Refit the drum, adjust the shoes and test the handbrake before you drive.'],
    note: 'If you haven’t worked on brakes before, have a garage fit these.',
  },
  suspension: {
    level: 'Garage job', time: 'Half a day', tools: [],
    steps: ['Replace both sides together, so the car sits level.', 'Ask the garage to check the top mounts and bushes while it’s apart.', 'Get the wheels aligned afterwards.'],
    note: 'Car springs are under heavy load and can cause serious injury. Don’t take them apart at home.',
  },
  oil: {
    level: 'Beginner', time: '45 minutes', tools: ['Oil filter wrench', 'Drain pan', 'Socket set', 'Fresh engine oil'],
    steps: ['Warm the engine for a few minutes, switch it off and drain the old oil.', 'Unscrew the old filter and check its rubber seal came off with it.', 'Wipe fresh oil on the new seal and tighten the filter by hand.', 'Refill with oil, run the engine for a minute and check for leaks.'],
  },
  air: {
    level: 'Beginner', time: '10 minutes', tools: ['Screwdriver, on some cars'],
    steps: ['Open the air filter box under the bonnet.', 'Lift the old filter out and wipe the box clean.', 'Drop the new one in the same way up and close the box.'],
  },
  plugs: {
    level: 'Beginner', time: '45 minutes', tools: ['Spark plug socket', 'Extension bar', 'Torque wrench'],
    steps: ['Let the engine cool completely.', 'Do one plug at a time, so the leads or coils go back in the right place.', 'Thread each new plug in by hand first, then tighten it to the figure in your car’s handbook.'],
  },
  battery: {
    level: 'Beginner', time: '20 minutes', tools: ['10 mm spanner', 'Gloves'],
    steps: ['Switch off the engine and take the key out.', 'Disconnect the negative (−) cable first, then the positive (+).', 'Swap the battery and tighten its clamp.', 'Connect the positive (+) cable first, then the negative (−).'],
    note: 'You may need to reset the clock and radio. Some newer cars need the new battery registered by a garage.',
  },
  wheel: {
    level: 'Beginner', time: '20 minutes a wheel', tools: ['Jack', 'Wheel brace', 'Torque wrench'],
    steps: ['Park on level ground, loosen the nuts, then lift the car.', 'Swap the wheel and tighten the nuts by hand in a star pattern.', 'Lower the car and tighten them to the figure in your car’s handbook.', 'Check the nuts again after 50 km.'],
  },
  tyre: {
    level: 'Garage job', time: '30 minutes a tyre', tools: [],
    steps: ['Check the size matches the one on your current tyre’s sidewall.', 'Have a tyre shop fit and balance it.', 'Fit the same tyre on both sides of an axle.'],
  },
  clutch: {
    level: 'Garage job', time: 'Most of a day', tools: [],
    steps: ['The gearbox has to come out, so book a garage.', 'Ask them to check the pressure plate, release bearing and flywheel while it’s open.', 'Drive gently for the first 500 km so the plate beds in.'],
  },
  radiator: {
    level: 'Experienced', time: '2 to 3 hours', tools: ['Drain pan', 'Pliers', 'Socket set', 'Fresh coolant'],
    steps: ['Let the engine cool completely, then drain the coolant.', 'Disconnect the hoses and fan, and lift the old radiator out.', 'Fit the new one, reconnect everything and refill with the right coolant.', 'Run the engine with the heater on to clear trapped air, let it cool, then top up.'],
    note: 'Never open the cap on a hot engine.',
  },
  body: {
    level: 'Some experience', time: '1 to 2 hours', tools: ['Drill', 'Masking tape', 'Socket set'],
    steps: ['Hold the part in place and mark its position with masking tape.', 'Check it’s level and clears everything that opens.', 'Fix it on, then check every bolt again after a short drive.'],
  },
  tip: {
    level: 'Beginner', time: '10 minutes', tools: ['Screwdriver'],
    steps: ['Let the exhaust cool completely.', 'Measure your pipe, then slide the tip over it.', 'Line it up and tighten the clamp.'],
  },
  roof: {
    level: 'Beginner', time: '20 minutes', tools: [],
    steps: ['Fit roof bars made for your car.', 'Centre the box on the bars and tighten the clamps.', 'Keep the load under your car’s roof limit, and check the clamps before each trip.'],
  },
};

/** What makes sense to buy for the same job. */
export const GOES_WITH: Partial<Record<GuideKey, GuideKey[]>> = {
  pads: ['disc', 'shoes'], disc: ['pads', 'shoes'], shoes: ['pads', 'disc'], oil: ['plugs', 'air'], air: ['oil', 'plugs'], plugs: ['oil', 'air'],
  battery: ['plugs', 'oil'], wheel: ['pads', 'disc'], tyre: ['pads', 'wheel'], clutch: ['oil', 'plugs'], radiator: ['plugs', 'battery'], suspension: ['pads', 'wheel'],
};
