'use client';

import { useState } from 'react';
import { CARS, years } from '@/data/market/cars';
import { market } from '@/lib/market/store';
import styles from './CarPicker.module.css';

/** Make, model and year. Saves the car, so search results only show parts that fit it. */
export function CarPicker({ onDone, label = 'Find parts', stacked }: { onDone?: () => void; label?: string; stacked?: boolean }) {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const models = make ? CARS[make] : {};

  return (
    <form
      className={`${styles.picker} ${stacked ? styles.stacked : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        market.setCar({ make, model, year: Number(year) });
        onDone?.();
      }}
    >
      <select className="input" aria-label="Make" required value={make} onChange={(e) => { setMake(e.target.value); setModel(''); setYear(''); }}>
        <option value="">Make</option>
        {Object.keys(CARS).map((m) => <option key={m}>{m}</option>)}
      </select>
      <select className="input" aria-label="Model" required disabled={!make} value={model} onChange={(e) => { setModel(e.target.value); setYear(''); }}>
        <option value="">Model</option>
        {Object.keys(models).map((m) => <option key={m}>{m}</option>)}
      </select>
      <select className="input" aria-label="Year" required disabled={!model} value={year} onChange={(e) => setYear(e.target.value)}>
        <option value="">Year</option>
        {model && years(models[model]).map((y) => <option key={y}>{y}</option>)}
      </select>
      <button className="btn">{label}</button>
    </form>
  );
}
