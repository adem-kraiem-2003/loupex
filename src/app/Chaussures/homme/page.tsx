'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

export default function ChaussuresHommePage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryPage
        title="Chaussures Homme"
        categoryFilters={['Chaussures Homme']}
        maxPrice={300}
        targetedSex="homme"
        showSizes={true}
        showColors={true}
        showBrands={true}
        sizeLabel="Pointures"
        emptyMessage="Aucune chaussure homme ne correspond à vos critères de recherche."
        backButton={{
          text: "Retour aux chaussures",
          href: "/Chaussures"
        }}
      />
    </Suspense>
  );
}
