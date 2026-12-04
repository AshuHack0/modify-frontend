'use client';

import { fitsCar, sortListings } from '@/lib/market/search';
import { useListings, useMarket } from '@/lib/market/store';
import { ListingCarousel } from './ListingCard';
import { BrakeJob } from './landing/BrakeJob';
import { Budget } from './landing/Budget';
import { CarMap } from './landing/CarMap';
import { Categories } from './landing/Categories';
import { Compare } from './landing/Compare';
import { Faq } from './landing/Faq';
import { Hero } from './landing/Hero';
import { SellBanner } from './landing/SellBanner';
import { ShopByCar } from './landing/ShopByCar';
import { Shops } from './landing/Shops';
import { Symptoms } from './landing/Symptoms';
import styles from './Landing.module.css';

export function Landing() {
  const { car } = useMarket();
  const all = useListings();
  const onSale = all.filter((l) => l.stock > 0);
  const fitting = onSale.filter((l) => !car || fitsCar(l, car));
  const deals = onSale.filter((l) => l.mrp && l.mrp > l.price).sort((a, b) => b.mrp! / b.price - a.mrp! / a.price);

  return (
    <div className={styles.page}>
      <Hero listings={all} />
      <Categories />
      <ListingCarousel title="Biggest price drops" href="/parts?deal=1&all=1" listings={deals.slice(0, 12)} />
      <CarMap listings={fitting} />
      <Symptoms listings={onSale} car={car} />
      <Budget listings={fitting} />
      <ListingCarousel title={car ? `New for your ${car.model}` : 'Newly listed'} href="/parts?sort=new" listings={sortListings(fitting, 'new').slice(0, 12)} />
      <BrakeJob listings={onSale} car={car} />
      <ShopByCar listings={onSale} />
      <SellBanner />
      <ListingCarousel title="Used and refurbished" href="/parts?cond=used&cond=refurbished&all=1" listings={onSale.filter((l) => l.condition !== 'new').slice(0, 12)} />
      <Compare />
      <Shops listings={onSale} />
      <Faq />
    </div>
  );
}
