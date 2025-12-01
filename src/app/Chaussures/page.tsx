'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

export default function ChaussuresPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryPage
        title="Chaussures"
        categoryFilters={['Chaussures', 'Chaussures Homme', 'Chaussures Femme']}
        maxPrice={1500}
        showSizes={true}
        showColors={true}
        showBrands={true}
        sizeLabel="Pointures"
        emptyMessage="Aucune chaussure ne correspond à vos critères de recherche."
      />
    </Suspense>
  );
}