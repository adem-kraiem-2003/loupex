// /pages/collection.tsx ou app/collection/page.tsx

'use client';

import CategoryPage from '../components/CategoryPage/CategoryPage';

export default function CollectionPage() {
  return (
    <CategoryPage
      title="Toute la Collection"
      categoryFilters={[]}
      maxPrice={10000} // Définissez une valeur maximale de prix élevée ou adaptée
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel="Tailles"
      emptyMessage="Aucun produit n'est disponible dans la collection."
    />
  );
}