'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import styles from './Carousel.module.css';

/** A titled row you can swipe, scroll or page through with the arrows. */
export function Carousel({ title, href, wide, children }: { title: string; href?: string; wide?: boolean; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current!;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    const size = new ResizeObserver(update);
    size.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [children]);

  const page = (dir: number) => track.current!.scrollBy({ left: dir * track.current!.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <section aria-label={title}>
      <div className={styles.head}>
        <h2>{title}</h2>
        {href && <Link className="link" href={href}>See all</Link>}
        {!(edge.start && edge.end) && (
          <div className={styles.arrows}>
            <button onClick={() => page(-1)} disabled={edge.start} aria-label="Previous"><ArrowLeft size={20} /></button>
            <button onClick={() => page(1)} disabled={edge.end} aria-label="Next"><ArrowRight size={20} /></button>
          </div>
        )}
      </div>
      <div ref={track} className={`${styles.track} ${wide ? styles.wide : ''}`}>{children}</div>
    </section>
  );
}
