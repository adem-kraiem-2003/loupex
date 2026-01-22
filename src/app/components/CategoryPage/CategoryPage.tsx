'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { generateProductTags, extractColorsFromProduct } from '../../utils/productUtils';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';
import CategorySkeleton from '../CategorySkeleton';

// Lazy load des composants lourds pour réduire le JS initial
const Footer = dynamic(() => import('../Footer'), {
  loading: () => <div className="h-40 bg-gray-100" />,
  ssr: false  // Footer n'est pas critique pour le SEO
});

const AnimatedPage = dynamic(() => import('../AnimatedPage'), {
  loading: () => null,
  ssr: true
});

// Code splitting: Dynamic imports avec lazy loading
const CategoryHeader = dynamic(() => import('./CategoryHeader'), {
  loading: () => <div className="h-20 bg-gray-100 animate-pulse" />,
  ssr: true
});

const ProductGrid = dynamic(() => import('./ProductGrid'), {
  loading: () => <div className="grid grid-cols-4 gap-6"><div className="h-64 bg-gray-100 animate-pulse rounded" /></div>,
  ssr: true
});

const LoadMoreButton = dynamic(() => import('./LoadMoreButton'), {
  loading: () => null,
  ssr: true
});
interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  gender?: string;
  brand?: string;
  sizes: string[];
  colors: string[];
  images: Array<{ color: string; image: string }>;
  quantity: number;
  createdAt?: string;
}

interface Filters {
  sortBy: string;
}

interface CategoryPageProps {
  // Configuration de la page
  title: string;
  categoryFilters: string[];
  maxPrice: number;
  
  // Options d'affichage des filtres
  showSizes?: boolean;
  showColors?: boolean;
  showBrands?: boolean;
  showGenderFilter?: boolean;
  
  // Gestion externe du genre (synchronisation URL)
  externalGender?: 'all' | 'homme' | 'femme';
  onExternalGenderChange?: (gender: 'all' | 'homme' | 'femme') => void;
  
  // Bouton de retour optionnel
  backButton?: {
    text: string;
    href: string;
  };
  
  // Personnalisation des labels
  sizeLabel?: string;
  emptyMessage?: string;
}

export default function CategoryPage({
  categoryFilters,
  backButton,
  showGenderFilter = false,
  externalGender,
  onExternalGenderChange,
  emptyMessage = "Aucun produit ne correspond à vos critères de recherche."
}: CategoryPageProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<Filters>({ sortBy: 'newest' });
  
  // Si externalGender est fourni, on l'utilise, sinon on utilise un state interne
  const [internalGender, setInternalGender] = useState<'all' | 'homme' | 'femme'>('all');
  const genderFilter = externalGender ?? internalGender;
  
  const [displayCount, setDisplayCount] = useState(8); // Pagination - réduit pour LCP rapide

  // Fonction de filtrage par genre ET tri
  const applyFiltersAndSort = useCallback((list: Product[], sortBy: string, gender: 'all' | 'homme' | 'femme') => {
    let filtered = [...list];
    
    // Appliquer le filtre genre si différent de 'all'
    if (gender !== 'all') {
      filtered = filtered.filter((p: Product) => {
        const categoryLower = p.category?.toLowerCase() || '';
        const productGender = p.gender?.toLowerCase() || '';
        
        // Vérifier si la catégorie contient le mot exact du genre
        // Utilisation d'un espace ou fin de chaîne pour éviter les faux positifs
        const categoryMatchesGender = 
          categoryLower.includes(` ${gender}`) || 
          categoryLower.endsWith(gender) ||
          categoryLower === gender;
        
        // En priorité, se baser sur la catégorie
        // Sinon, vérifier le champ gender seulement si la catégorie ne contient pas d'indication de genre
        const categoryHasGenderInfo = categoryLower.includes('homme') || categoryLower.includes('femme');
        
        if (categoryHasGenderInfo) {
          // Si la catégorie a une info de genre, se baser uniquement sur elle
          return categoryMatchesGender;
        } else {
          // Sinon, utiliser le champ gender (pour produits unisexe ou catégories sans genre)
          return productGender === gender || productGender === 'unisexe';
        }
      });
    }
    
    // Appliquer le tri
    switch (sortBy) {
      case 'price-asc':
        return filtered.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return filtered.sort((a, b) => b.price - a.price);
      case 'name':
        return filtered.sort((a, b) => a.name.localeCompare(b.name));
      default:
        // 'newest' - tri par défaut (déjà trié par l'API)
        return filtered;
    }
  }, []);

  // Pré-calculer les tags et couleurs pour toutes les produits
  const productTagsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    products.forEach(p => {
      map[p._id] = generateProductTags({ 
        createdAt: p.createdAt,
        isPromotion: Boolean(p.originalPrice)
      });
    });
    return map;
  }, [products]);

  const productColorsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    products.forEach(p => {
      map[p._id] = extractColorsFromProduct(p.colors);
    });
    return map;
  }, [products]);

  // Fetch des produits - Limiter à 24 pour réduire TBT
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Récupérer seulement 16 produits initialement pour LCP rapide
        interface ApiResponse {
          success?: boolean;
          data?: Product[];
        }
        
        const url = `${API_ROUTES.PRODUCTS.LIST()}?limit=16`;
        console.log('🔍 [CategoryPage] Fetching products from:', url);
        
        const json = await apiGet<ApiResponse | Product[]>(url);
        
        console.log('📦 [CategoryPage] API Response:', json);
        console.log('📦 [CategoryPage] Response type:', typeof json, Array.isArray(json) ? 'array' : 'object');

        const isApiResponse = (res: ApiResponse | Product[]): res is ApiResponse => 
          !Array.isArray(res) && typeof res === 'object';
        
        if (Array.isArray(json) || (isApiResponse(json) && json.success)) {
          const allProducts = Array.isArray(json) ? json : json.data || [];
          console.log('📦 [CategoryPage] All products count:', allProducts.length);
          console.log('📦 [CategoryPage] Category filters:', categoryFilters);
          
          const filtered = categoryFilters.length === 0 
            ? allProducts
            : allProducts.filter((p: Product) => categoryFilters.includes(p.category));

          console.log('📦 [CategoryPage] Filtered products count:', filtered.length);
          if (allProducts.length > 0) {
            console.log('📦 [CategoryPage] Sample product categories:', allProducts.slice(0, 3).map((p: Product) => p.category));
          }

          setProducts(filtered);
          setFilteredProducts(applyFiltersAndSort(filtered, filters.sortBy, genderFilter));
          setDisplayCount(12);
        } else {
          console.error('❌ [CategoryPage] Invalid response format:', json);
        }
      } catch (e) {
        console.error('❌ [CategoryPage] Erreur:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryFilters, filters.sortBy, genderFilter, applyFiltersAndSort]);

  // Update sort avec réduction des re-renders
  const updateSort = useCallback((sortBy: string) => {
    setFilters({ sortBy });
    setFilteredProducts(applyFiltersAndSort(products, sortBy, genderFilter));
    setDisplayCount(12);
  }, [products, genderFilter, applyFiltersAndSort]);

  // Update gender filter - utilise le callback externe si fourni
  const handleGenderChange = useCallback((newGender: 'all' | 'homme' | 'femme') => {
    if (onExternalGenderChange) {
      // Mode synchronisé avec l'URL (callback externe)
      onExternalGenderChange(newGender);
    } else {
      // Mode interne (state local)
      setInternalGender(newGender);
    }
    setFilteredProducts(applyFiltersAndSort(products, filters.sortBy, newGender));
    setDisplayCount(12);
  }, [products, filters.sortBy, applyFiltersAndSort, onExternalGenderChange]);

  // Clear filters (reset au tri par défaut)
  const clearFilters = useCallback(() => {
    setFilters({ sortBy: 'newest' });
    if (onExternalGenderChange) {
      onExternalGenderChange('all');
    } else {
      setInternalGender('all');
    }
    setFilteredProducts(applyFiltersAndSort(products, 'newest', 'all'));
    setDisplayCount(12);
  }, [products, applyFiltersAndSort, onExternalGenderChange]);

  // Afficher seulement les produits demandés (pagination)
  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, displayCount);
  }, [filteredProducts, displayCount]);

  // Vérifier s'il y a plus de produits à charger
  const hasMore = displayCount < filteredProducts.length;
  const viewProduct = (productId: string): void => {
    router.push(`/product?id=${productId}`);
  };


  if (loading) {
    return (
      <CategorySkeleton />
    );
  }

  return (
    <AnimatedPage>
    <div className="min-h-screen bg-gray-50">
      {/* Header de la page */}
      <CategoryHeader 
        sortBy={filters.sortBy} 
        onSortChange={updateSort}
        genderFilter={genderFilter}
        onGenderChange={handleGenderChange}
        showGenderFilter={showGenderFilter}
        backButton={backButton}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Grille des produits */}
        <div className="flex-1">
          <ProductGrid
            products={displayedProducts}
            onViewProduct={viewProduct}
            onClearFilters={clearFilters}
            productTags={productTagsMap}
            productColors={productColorsMap}
            emptyMessage={emptyMessage}
          />

          {/* Bouton "Charger plus" pour la pagination */}
          <LoadMoreButton
            hasMore={hasMore}
            remainingCount={filteredProducts.length - displayCount}
            onLoadMore={() => setDisplayCount(prev => prev + 12)}
          />
        </div>
      </div>
      <Footer />
    </div>
    </AnimatedPage>
  );
}