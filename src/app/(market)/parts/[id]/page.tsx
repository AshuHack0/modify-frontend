import { ProductView } from '@/components/market/ProductView';
import { LISTINGS } from '@/data/market/listings';

export function generateMetadata({ params }: { params: { id: string } }) {
  return { title: `${LISTINGS.find((l) => l.id === params.id)?.title ?? 'Car part'} — Modified` };
}

export default function Page({ params }: { params: { id: string } }) {
  return <ProductView key={params.id} id={params.id} />;
}
