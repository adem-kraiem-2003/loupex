'use client';

import { Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});


// Configuration spécifique aux chaussures
const CHAUSSURES_CONFIG = {
  title: 'Chaussures',
  categoryFilters: ['Chaussures', 'Chaussures Homme', 'Chaussures Femme'],
  maxPrice: 1500,
  sizeLabel: 'Pointures',
  emptyMessage: 'Aucune chaussure ne correspond à vos critères de recherche.',
  backButton: {
    text: 'Retour à l\'accueil',
    href: '/'
  }
};

function ChaussuresContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Lire le genre depuis l'URL
  const genreParam = searchParams.get('genre')?.toLowerCase();
  const currentGender: 'all' | 'homme' | 'femme' = 
    genreParam === 'homme' ? 'homme' : 
    genreParam === 'femme' ? 'femme' : 'all';

  // Callback pour mettre à jour l'URL quand le genre change
  const handleGenderChange = useCallback((newGender: 'all' | 'homme' | 'femme') => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (newGender === 'all') {
      // Supprimer le param genre si "Tous" sélectionné
      params.delete('genre');
    } else {
      // Ajouter/modifier le param genre
      params.set('genre', newGender);
    }
    
    // Mettre à jour l'URL sans recharger la page
    const newUrl = params.toString() ? `/Chaussures?${params.toString()}` : '/Chaussures';
    router.push(newUrl, { scroll: false });
  }, [searchParams, router]);

  // Titre dynamique selon le genre
  const dynamicTitle = currentGender === 'homme' 
    ? 'Chaussures Homme' 
    : currentGender === 'femme' 
      ? 'Chaussures Femme' 
      : 'Chaussures';

  return (
    <CategoryPage
      title={dynamicTitle}
      categoryFilters={CHAUSSURES_CONFIG.categoryFilters}
      maxPrice={CHAUSSURES_CONFIG.maxPrice}
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel={CHAUSSURES_CONFIG.sizeLabel}
      emptyMessage={CHAUSSURES_CONFIG.emptyMessage}
      backButton={CHAUSSURES_CONFIG.backButton}
      showGenderFilter={true}
      externalGender={currentGender}
      onExternalGenderChange={handleGenderChange}
    />
  );
}

export default function ChaussuresPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <ChaussuresContent />
    </Suspense>
  );
}