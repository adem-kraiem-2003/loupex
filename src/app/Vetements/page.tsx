'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

export default function VetementsPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryPage
        title="Vêtements"
        categoryFilters={['Vetements']}
        maxPrice={1000}
        showSizes={true}
        showColors={true}
        showBrands={true}
        sizeLabel="Tailles"
        emptyMessage="Aucun vêtement ne correspond à vos critères de recherche."
      />
    </Suspense>
  );
}
