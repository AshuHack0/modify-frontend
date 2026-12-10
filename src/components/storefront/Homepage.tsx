'use client';

/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CARS } from '@/data/market/cars';
import { market } from '@/lib/market/store';
import { hrefFor } from './links';
import styles from './Homepage.module.css';

const POPULAR = ['Coilovers', 'Forged wheels', 'Catback exhaust', 'Turbo kits', 'LED headlights'];

const TRUST = [
  ['shield', 'Guaranteed fitment', 'Tell us your car once and every listing is checked against it'],
  ['verified', 'Verified sellers only', 'Every seller is vetted before a single part goes live'],
  ['returns', 'Free 30-day returns', 'Wrong part or changed your mind, send it back on us'],
];

const CATEGORIES = [
  ['Wheels & tyres', 'wheels', '24,800', 'light'], ['Suspension', 'suspension', '18,400'], ['Exhaust', 'exhaust', '12,900', 'light'],
  ['Intake & turbo', 'intake', '9,600'], ['Brakes', 'brakes', '15,200'], ['Exterior', 'exterior', '31,500'],
];

/** The four listings shown in the design. */
const TRENDING = [
  { photo: 'coilovers', condition: 'NEW', fits: true, brand: 'BC RACING', title: 'BR Series coilover kit, front and rear', price: '$1,145', ships: 2, q: 'coilovers' },
  { photo: 'wheels', condition: 'NEW', fits: true, brand: 'VOLK RACING', title: 'TE37 Saga forged wheels, 18×9.5 set of 4', price: '$3,480', ships: 4, q: 'forged wheels' },
  { photo: 'exhaust', condition: 'OPEN BOX', fits: false, brand: 'TOMEI', title: 'Expreme Ti titanium catback exhaust', price: '$1,290', ships: 3, q: 'exhaust' },
  { photo: 'turbo', condition: 'NEW', fits: false, brand: 'GARRETT', title: 'G25-660 turbocharger, 0.72 A/R', price: '$2,150', ships: 2, q: 'turbo' },
];
const FITS = '2020 Mercedes-Benz CLA';

const MAKES = [
  ['Audi', '16,400'], ['Bentley', '2,100'], ['BMW', '19,400'], ['Ferrari', '1,850'], ['Honda', '14,200'], ['Maserati', '2,400'],
  ['Mazda', '8,900'], ['Mercedes-Benz', '18,700'], ['Nissan', '12,100'], ['Toyota', '16,700'], ['Volkswagen', '10,500'],
];

const STEPS = [
  ['Add your car', 'Pick year, make, model and trim once. Every listing then shows a clear fits or does not fit against your car.', 'Takes 20 seconds'],
  ['Buy it or make an offer', 'Pay the asking price, or send the seller an offer. Payment is held until the part is on its way.', 'Most sellers reply in a day'],
  ['We handle the shipping', 'Freight is quoted up front on every listing, from a single bracket to a full wide-body kit. Tracked to your door.', 'Tracked end to end'],
];

const YEARS = Array.from({ length: 17 }, (_, i) => 2026 - i);

function SectionHead({ title, sub, link, href }: { title: string; sub: string; link: string; href: string }) {
  return (
    <div className={styles.head}>
      <div><h2>{title}</h2><p>{sub}</p></div>
      <Link href={href} className={styles.redLink}>{link}<img src="/home/icon-arrow-red.svg" alt="" width={16} height={16} /></Link>
    </div>
  );
}

function Garage() {
  const router = useRouter();
  const [year, setYear] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const y = Number(year);
  const covers = ([from, to]: [number, number]) => !y || (y >= from && y <= to);
  const makes = Object.keys(CARS).filter((m) => Object.values(CARS[m]).some(covers));
  const models = make ? Object.keys(CARS[make]).filter((m) => covers(CARS[make][m])) : [];

  return (
    <section id="garage" className={styles.garageBand}>
      <form
        className={styles.garageCard}
        onSubmit={(e) => {
          e.preventDefault();
          market.setCar({ make, model, year: y });
          router.push('/parts');
        }}
      >
        <div className={styles.garageHead}>
          <div><h2>My Garage</h2><p>Save your car once. From then on every listing tells you straight away whether it fits.</p></div>
          <Link href="/#how" className={styles.redLink}>How fitment works<img src="/home/icon-arrow-red.svg" alt="" width={16} height={16} /></Link>
        </div>
        <div className={styles.selector}>
          <select required aria-label="Year" value={year} onChange={(e) => { setYear(e.target.value); setMake(''); setModel(''); }}>
            <option value="">Year</option>{YEARS.map((n) => <option key={n}>{n}</option>)}
          </select>
          <select required aria-label="Make" value={make} disabled={!year} onChange={(e) => { setMake(e.target.value); setModel(''); }}>
            <option value="">Make</option>{makes.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select required aria-label="Model" value={model} disabled={!make} onChange={(e) => setModel(e.target.value)}>
            <option value="">Model</option>{models.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select aria-label="Trim or engine (optional)" disabled={!model} defaultValue="">
            <option value="">Trim / engine</option><option value="any">Any trim</option>
          </select>
          <button>Find parts that fit</button>
        </div>
      </form>
    </section>
  );
}

function ProductCard({ p }: { p: (typeof TRENDING)[number] }) {
  const [saved, setSaved] = useState(false);
  return (
    <article className={styles.card}>
      <Link href={`/parts?q=${encodeURIComponent(p.q)}&all=1`} className={styles.cardLink}>
        <div className={styles.media}>
          <Image src={`/home/prod-${p.photo}.png`} alt="" fill sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 320px" />
          <div className={styles.badges}>
            <span>{p.condition}</span>
            <span className={p.fits ? styles.fits : styles.check}>{p.fits ? 'FITS YOUR CAR' : 'CHECK FITMENT'}</span>
          </div>
        </div>
        <div className={styles.cardBody}>
          <p className={styles.brand}>{p.brand}</p>
          <h3>{p.title}</h3>
          <p className={styles.price}>{p.price}</p>
          <p className={p.fits ? styles.fitLine : styles.meta}>
            <img src={`/home/icon-check-${p.fits ? 'green' : 'grey'}.svg`} alt="" width={14} height={14} />
            {p.fits ? `Fits ${FITS}` : 'Add your car to check fitment'}
          </p>
          <p className={styles.meta}><img src="/home/icon-truck.svg" alt="" width={14} height={14} />Ships in {p.ships} days</p>
        </div>
      </Link>
      <button className={styles.fav} aria-pressed={saved} aria-label={`Save ${p.title}`} onClick={() => setSaved(!saved)}>
        <img src="/home/icon-heart-card.svg" alt="" width={17} height={17} />
      </button>
    </article>
  );
}

export function Homepage() {
  const router = useRouter();

  return (
    <>
      <section className={styles.hero}>
        <Image className={styles.heroPhoto} src="/home/hero.png" alt="Grey sports car with bronze wheels in a white studio" fill priority sizes="100vw" />
        <div className={styles.scrim} aria-hidden />
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><img src="/home/dot-hero.svg" alt="" width={6} height={6} />THE MARKETPLACE FOR MODIFIED CARS</p>
          <h1>Every part for your build, <br />in one place.</h1>
          <p className={styles.lead}>Wheels, suspension, exhaust, turbo kits and more, from thousands of verified sellers. Add your car and we only show you parts that fit.</p>
          <form
            className={styles.heroSearch}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = String(new FormData(e.currentTarget).get('q')).trim();
              router.push(q ? `/parts?q=${encodeURIComponent(q)}&all=1` : '/parts');
            }}
          >
            <img src="/home/icon-search-hero.svg" alt="" width={20} height={20} />
            <input name="q" type="search" placeholder="Try “BC Racing coilovers” or “EK9 front lip”" aria-label="Search parts" />
            <button>Search parts</button>
          </form>
          <div className={styles.popular}>
            <span>Popular</span>
            {POPULAR.map((p) => <Link key={p} href={`/parts?q=${encodeURIComponent(p)}&all=1`}>{p}</Link>)}
          </div>
        </div>
      </section>

      <section className={styles.trust} aria-label="Why buy here">
        {TRUST.map(([icon, title, text]) => (
          <div key={title}>
            <span><img src={`/home/icon-${icon}.svg`} alt="" width={20} height={20} /></span>
            <p><strong>{title}</strong>{text}</p>
          </div>
        ))}
      </section>

      <Garage />

      <section className={styles.section}>
        <SectionHead title="Shop by category" sub="Over 180,000 parts across every corner of the build" link="See all categories" href="/parts" />
        <div className={styles.tiles}>
          {CATEGORIES.map(([name, img, count, light]) => (
            <Link key={name} href={hrefFor(name)} className={`${styles.tile} ${light ? styles.unshaded : ''}`}>
              <Image src={`/home/cat-${img}.png`} alt="" fill sizes="(max-width: 700px) 45vw, 220px" />
              <strong>{name}</strong>
              <span>{count} PARTS</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <SectionHead title="Trending this week" sub="What builders are buying right now" link="See all listings" href="/parts?sort=new&all=1" />
        <div className={styles.products}>{TRENDING.map((p) => <ProductCard key={p.title} p={p} />)}</div>
      </section>

      <section className={`${styles.section} ${styles.promos}`}>
        <div className={styles.promoDark}>
          <span className={styles.promoIcon}><img src="/home/icon-tag.svg" alt="" width={22} height={22} /></span>
          <h2>Sell your parts to people who actually want them</h2>
          <p>List take-offs, spares and whole setups in a couple of minutes. No listing fees, and we handle the freight quote.</p>
          <Link href="/sell/new" className={styles.btnWhite}>Start selling<img src="/home/icon-arrow-dark.svg" alt="" width={16} height={16} /></Link>
        </div>
        <div className={styles.promoLight}>
          <span className={styles.promoIcon}><img src="/home/icon-cube.svg" alt="" width={22} height={22} /></span>
          <h2>See the part on your car before you buy</h2>
          <p>Add your car to My Garage and preview wheels, kits and body parts on it in 3D, from every angle.</p>
          <Link href="/studio" className={styles.btnRed}>Try the 3D preview<img src="/home/icon-arrow-grey.svg" alt="" width={16} height={16} /></Link>
        </div>
      </section>

      <section id="vehicles" className={styles.section}>
        <SectionHead title="Shop by vehicle" sub="Jump straight to the parts that fit your make" link="See all makes" href="/parts" />
        <div className={styles.makes}>
          {MAKES.map(([make, count]) => (
            <Link key={make} href={`/parts?q=${encodeURIComponent(make)}&all=1`} className={styles.make}>
              <span className={styles.mono}>{make[0]}</span>
              <span className={styles.makeText}><strong>{make}</strong>{count} parts</span>
              <img src="/home/icon-arrow-make.svg" alt="" width={18} height={18} />
            </Link>
          ))}
          <Link href="/parts" className={styles.allMakes}>See all 48 makes<img src="/home/icon-arrow-red.svg" alt="" width={16} height={16} /></Link>
        </div>
      </section>

      <section id="how" className={styles.how}>
        <div className={styles.howIntro}>
          <p className={styles.kicker}>HOW BUYING WORKS</p>
          <h2>From part number to fitted, without the guesswork.</h2>
          <p>Modified is a marketplace, so the parts come from sellers we have already vetted. We handle fitment, payment and the freight.</p>
          <Link href="/parts" className={styles.redLink}>Browse all parts<img src="/home/icon-arrow-red.svg" alt="" width={16} height={16} /></Link>
        </div>
        <ol className={styles.steps}>
          {STEPS.map(([title, text, note], i) => (
            <li key={title}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <div><h3>{title}</h3><p>{text}</p></div>
              <small>{note}</small>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
