'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

// Code-splitting: charger le composant lourd de manière lazy
const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

export default function CollectionPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryPage
        title="Toute la Collection"
        categoryFilters={[]}
        maxPrice={10000}
        showSizes={true}
        showColors={true}
        showBrands={true}
        sizeLabel="Tailles"
        emptyMessage="Aucun produit n'est disponible dans la collection."
      />
    </Suspense>
  );
}