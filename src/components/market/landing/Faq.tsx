import styles from './Faq.module.css';

const QUESTIONS = [
  ['How do I know a part fits my car?', 'Add your make, model and year. Parts the seller has listed for that car get a green “Fits” tick, and the rest are hidden. If your car has been modified, compare the part number too.'],
  ['What if it doesn’t fit?', 'Each part shows its return period next to the Buy button. Some used parts can’t be returned, so check before you order.'],
  ['How do I pay?', 'Cash on delivery for now.'],
  ['Can I sell used parts?', 'Yes. Choose “Used” or “Refurbished” when you list the part, and describe any wear.'],
];

export function Faq() {
  return (
    <section className={styles.faq}>
      <h2>Questions</h2>
      <div>
        {QUESTIONS.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </section>
  );
}
