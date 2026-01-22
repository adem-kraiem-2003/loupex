'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import CategorySkeleton from '../components/CategorySkeleton';

const CategoryPage = dynamic(() => import('../components/CategoryPage/CategoryPage'), {
  loading: () => <CategorySkeleton />,
  ssr: true
});

/**
 * Page Catalogue Générique - Gestion dynamique des catégories et filtres
 * 
 * Utilisation via query params :
 * - /catalogue?type=vetements&genre=homme  → Vêtements Homme
 * - /catalogue?type=chaussures&genre=femme → Chaussures Femme
 * - /catalogue?type=vetements              → Tous les vêtements
 * - /catalogue                             → Toute la collection
 * 
 * Paramètres supportés :
 * - type: 'vetements' | 'chaussures' | undefined (tous)
 * - genre: 'homme' | 'femme' | undefined (tous)
 */

interface CatalogueConfig {
  title: string;
  categoryFilters: string[];
  maxPrice: number;
  sizeLabel: string;
  emptyMessage: string;
  backButton?: {
    text: string;
    href: string;
  };
}

/**
 * Configuration des catégories par type
 * Permet d'ajouter facilement de nouvelles catégories
 */
const CATEGORY_CONFIG: Record<string, CatalogueConfig> = {
  'vetements': {
    title: 'Vêtements',
    categoryFilters: ['Vetements Homme', 'Vetements Femme'],
    maxPrice: 1000,
    sizeLabel: 'Tailles',
    emptyMessage: 'Aucun vêtement ne correspond à vos critères de recherche.'
  },
  'chaussures': {
    title: 'Chaussures',
    categoryFilters: ['Chaussures', 'Chaussures Homme', 'Chaussures Femme'],
    maxPrice: 1500,
    sizeLabel: 'Pointures',
    emptyMessage: 'Aucune chaussure ne correspond à vos critères de recherche.'
  },
  'all': {
    title: 'Toute la Collection',
    categoryFilters: [],
    maxPrice: 10000,
    sizeLabel: 'Tailles',
    emptyMessage: "Aucun produit n'est disponible dans la collection."
  }
};

/**
 * Mapping des sous-catégories par type et genre
 * Permet un filtrage précis basé sur les catégories de la base de données
 */
const SUBCATEGORY_MAPPING: Record<string, Record<string, string[]>> = {
  'vetements': {
    'homme': ['Vetements Homme'],
    'femme': ['Vetements Femme'],
    'all': ['Vetements Homme', 'Vetements Femme']
  },
  'chaussures': {
    'homme': ['Chaussures Homme'],
    'femme': ['Chaussures Femme'],
    'all': ['Chaussures', 'Chaussures Homme', 'Chaussures Femme']
  }
};

function CatalogueContent() {
  const searchParams = useSearchParams();
  const [config, setConfig] = useState<CatalogueConfig>(CATEGORY_CONFIG.all);

  useEffect(() => {
    const type = searchParams.get('type')?.toLowerCase() || 'all';

    // Récupérer la configuration de base
    const baseConfig = CATEGORY_CONFIG[type] || CATEGORY_CONFIG.all;
    
    // Utiliser la configuration complète (toutes les sous-catégories)
    // Le filtre genre sera appliqué côté client dans CategoryPage
    setConfig(baseConfig);
  }, [searchParams]);

  // Déterminer si on doit afficher le filtre genre
  const type = searchParams.get('type')?.toLowerCase() || 'all';
  const showGenderFilter = (type === 'vetements' || type === 'chaussures');

  return (
    <CategoryPage
      title={config.title}
      categoryFilters={config.categoryFilters}
      maxPrice={config.maxPrice}
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel={config.sizeLabel}
      emptyMessage={config.emptyMessage}
      backButton={config.backButton}
      showGenderFilter={showGenderFilter}
    />
  );
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CatalogueContent />
    </Suspense>
  );
}
