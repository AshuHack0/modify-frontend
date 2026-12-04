/** Cars offered in the fitment pickers: make -> model -> [first year, last year]. */
export const CARS: Record<string, Record<string, [number, number]>> = {
  'Maruti Suzuki': { Swift: [2011, 2026], Baleno: [2015, 2026], Brezza: [2016, 2026], 'Wagon R': [2010, 2026] },
  Hyundai: { i20: [2012, 2026], Creta: [2015, 2026], Venue: [2019, 2026], Verna: [2011, 2026] },
  Tata: { Nexon: [2017, 2026], Punch: [2021, 2026], Harrier: [2019, 2026], Tiago: [2016, 2026] },
  Mahindra: { Scorpio: [2014, 2026], Thar: [2020, 2026], XUV700: [2021, 2026] },
  Honda: { City: [2011, 2026], Amaze: [2013, 2026] },
  Toyota: { 'Innova Crysta': [2016, 2026], Fortuner: [2012, 2026] },
  Volkswagen: { Polo: [2010, 2022], Virtus: [2022, 2026] },
  BMW: { '3 Series': [2012, 2026], X5: [2014, 2026] },
  'Mercedes-Benz': { 'C-Class': [2014, 2026], GLC: [2016, 2026] },
};

export const years = ([from, to]: [number, number]) => Array.from({ length: to - from + 1 }, (_, i) => to - i);
