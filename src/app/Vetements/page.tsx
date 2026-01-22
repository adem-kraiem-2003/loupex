'use client';

import { Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

/**
 * Page Vêtements - Page autonome avec filtrage par genre
 * 
 * URLs supportées :
 * - /Vetements           → Tous les vêtements (Homme + Femme)
 * - /Vetements?genre=homme → Vêtements Homme uniquement
 * - /Vetements?genre=femme → Vêtements Femme uniquement
 * 
 * Le filtre genre est synchronisé avec l'URL via query params
 * Changer le filtre modifie l'URL sans recharger la page
 */

// Configuration spécifique aux vêtements
const VETEMENTS_CONFIG = {
  title: 'Vêtements',
  categoryFilters: ['Vetements Homme', 'Vetements Femme'],
  maxPrice: 1000,
  sizeLabel: 'Tailles',
  emptyMessage: 'Aucun vêtement ne correspond à vos critères de recherche.',
  backButton: {
    text: 'Retour à l\'accueil',
    href: '/'
  }
};

function VetementsContent() {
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
    const newUrl = params.toString() ? `/Vetements?${params.toString()}` : '/Vetements';
    router.push(newUrl, { scroll: false });
  }, [searchParams, router]);

  // Titre dynamique selon le genre
  const dynamicTitle = currentGender === 'homme' 
    ? 'Vêtements Homme' 
    : currentGender === 'femme' 
      ? 'Vêtements Femme' 
      : 'Vêtements';

  return (
    <CategoryPage
      title={dynamicTitle}
      categoryFilters={VETEMENTS_CONFIG.categoryFilters}
      maxPrice={VETEMENTS_CONFIG.maxPrice}
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel={VETEMENTS_CONFIG.sizeLabel}
      emptyMessage={VETEMENTS_CONFIG.emptyMessage}
      backButton={VETEMENTS_CONFIG.backButton}
      showGenderFilter={true}
      externalGender={currentGender}
      onExternalGenderChange={handleGenderChange}
    />
  );
}

export default function VetementsPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <VetementsContent />
    </Suspense>
  );
}
