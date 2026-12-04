'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pause, Play } from 'lucide-react';
import { img } from '@/data/market/listings';
import { inr } from '@/lib/market/store';
import type { Listing } from '@/lib/market/types';
import { CarPicker } from '../CarPicker';
import styles from './Hero.module.css';

export function Hero({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const from = (category: string) => inr(Math.min(...listings.filter((l) => l.category === category).map((l) => l.price)));

  const slides = [
    {
      tab: 'Find your part', color: '#e9ecf1', art: ['disc-front', 'shock'],
      body: (
        <>
          <h1>Find the part that fits your car.</h1>
          <p>Brakes, filters, suspension, wheels and more, from sellers across India.</p>
          <div className={styles.picker}><CarPicker onDone={() => router.push('/parts')} /></div>
        </>
      ),
    },
    {
      tab: 'Wheels', color: '#ffe08a', art: ['wheel-mesh', 'wheel-y'],
      body: <><h2>New wheels, whole new car.</h2><p>Alloys and tyres from {from('wheels')}.</p><Link className="btn" href="/parts?cat=wheels">Shop wheels</Link></>,
    },
    {
      tab: 'Brakes', color: '#cdd8e6', art: ['brake-disc', 'brake-pads'],
      body: <><h2>Brakes squealing? Start here.</h2><p>Pads, discs and shoes from {from('brakes')}.</p><Link className="btn" href="/parts?cat=brakes">Shop brakes</Link></>,
    },
    {
      tab: 'Sell', color: '#ffd0bb', art: ['radiator', 'springs'],
      body: <><h2>Your spare parts are someone&apos;s fix.</h2><p>New, refurbished or used. Add a photo, set a price, and it&apos;s on sale.</p><Link className="btn" href="/sell/new">List a part</Link></>,
    },
  ];

  // Off-screen slides must not take keyboard focus.
  useEffect(() => {
    Array.from(track.current!.children).forEach((el, i) => { (el as HTMLElement).inert = i !== active; });
  }, [active]);

  const go = (i: number) => track.current!.scrollTo({ left: i * track.current!.clientWidth, behavior: 'smooth' });
  const stop = () => setPlaying(false);

  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className={styles.hero}>
      <div
        ref={track}
        className={styles.track}
        onPointerDown={stop}
        onFocus={stop}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {slides.map((s, i) => (
          <div key={s.tab} className={`${styles.slide} ${i === active ? styles.on : ''}`} style={{ background: s.color }} role="group" aria-roledescription="slide" aria-label={s.tab}>
            <div className={styles.copy}>{s.body}</div>
            <div className={styles.art} aria-hidden>{s.art.map((a) => <img key={a} src={img(a)} alt="" />)}</div>
          </div>
        ))}
      </div>
      <div className={`${styles.tabs} ${playing ? '' : styles.paused}`}>
        {slides.map((s, i) => (
          <button key={s.tab} aria-current={i === active} onClick={() => { stop(); go(i); }}>
            {/* The progress line is also the timer: when it fills, the next slide comes in. */}
            <i onAnimationEnd={() => go((i + 1) % slides.length)} />
            {s.tab}
          </button>
        ))}
        <button className={styles.play} onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause slides' : 'Play slides'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
      </div>
    </section>
  );
}
