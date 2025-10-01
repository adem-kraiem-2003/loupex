'use client';

import CategoryPage from '../../components/CategoryPage/CategoryPage';

export default function ChaussuresHommePage() {
  return (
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
  );
}
