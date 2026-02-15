'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  
  
  // Personnalisation des labels
  sizeLabel?: string;
  emptyMessage?: string;
}

export default function CategoryPage({
  categoryFilters,
  
  showGenderFilter = false,
  externalGender,
  onExternalGenderChange,
  emptyMessage = "Aucun produit ne correspond à vos critères de recherche."
}: CategoryPageProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filters, setFilters] = useState<Filters>({ sortBy: 'newest' });
  
  // Si externalGender est fourni, on l'utilise, sinon on utilise un state interne
  const [internalGender, setInternalGender] = useState<'all' | 'homme' | 'femme'>('all');
  const genderFilter = externalGender ?? internalGender;
  
  const [displayCount, setDisplayCount] = useState(8); // Pagination - réduit pour LCP rapide

  // ✅ Clé stable pour les categoryFilters
  const categoryFiltersKey = useMemo(() => categoryFilters.join(','), [categoryFilters]);
  
  // ✅ Ref pour éviter les fetch en double pendant le même cycle
  const fetchInProgress = useRef<boolean>(false);

  // Fonction de filtrage par genre ET tri - Pure function, pas de dépendances externes
  const applyFiltersAndSort = useCallback((list: Product[], sortBy: string, gender: 'all' | 'homme' | 'femme') => {
    let filtered = [...list];
    
    // Appliquer le filtre genre si différent de 'all'
    if (gender !== 'all') {
      filtered = filtered.filter((p: Product) => {
        const categoryLower = p.category?.toLowerCase() || '';
        const productGender = p.gender?.toLowerCase() || '';
        
        const categoryMatchesGender = 
          categoryLower.includes(` ${gender}`) || 
          categoryLower.endsWith(gender) ||
          categoryLower === gender;
        
        const categoryHasGenderInfo = categoryLower.includes('homme') || categoryLower.includes('femme');
        
        if (categoryHasGenderInfo) {
          return categoryMatchesGender;
        } else {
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

  // ✅ OPTIMISATION: Fetch une seule fois par configuration de catégorie
  useEffect(() => {
    // Éviter les fetch en double pendant le même cycle
    if (fetchInProgress.current) return;
    
    // AbortController pour annuler le fetch si le composant est démonté
    const abortController = new AbortController();
    let timeoutId: NodeJS.Timeout | null = null;
    let isMounted = true;

    const fetchProducts = async () => {
      fetchInProgress.current = true;
      
      try {
        setLoading(true);
        
        interface ApiResponse {
          success?: boolean;
          data?: Product[];
        }
        
        // ✅ Timeout de sécurité (15 secondes) pour éviter les promesses qui ne se résolvent jamais
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('Timeout: API request took too long'));
          }, 15000);
        });
        
        // ✅ Fetch TOUS les produits une fois, avec cache navigateur
        const url = `${API_ROUTES.PRODUCTS.LIST()}?limit=100`;
        
        const fetchPromise = apiGet<ApiResponse | Product[]>(url);
        
        // Race entre le fetch et le timeout
        const json = await Promise.race([fetchPromise, timeoutPromise]);
        
        // Annuler le timeout si le fetch a réussi
        if (timeoutId) clearTimeout(timeoutId);

        // Vérifier si le composant est toujours monté
        if (!isMounted) return;

        const isApiResponse = (res: ApiResponse | Product[]): res is ApiResponse => 
          !Array.isArray(res) && typeof res === 'object';
        
        if (Array.isArray(json) || (isApiResponse(json) && json.success)) {
          const allProducts = Array.isArray(json) ? json : json.data || [];
          
          // Filtrer par catégorie uniquement (tri/genre côté client)
          const filtered = categoryFilters.length === 0 
            ? allProducts
            : allProducts.filter((p: Product) => categoryFilters.includes(p.category));

          setProducts(filtered);
        } else {
          // Réponse API invalide - définir un tableau vide
          console.warn('⚠️ [CategoryPage] Réponse API invalide:', json);
          setProducts([]);
        }
      } catch (e) {
        console.error('❌ [CategoryPage] Erreur:', e);
        // En cas d'erreur, définir un tableau vide pour sortir du loading
        if (isMounted) {
          setProducts([]);
        }
      } finally {
        // ✅ GARANTIE: loading passe TOUJOURS à false
        if (isMounted) {
          setLoading(false);
        }
        fetchInProgress.current = false;
      }
    };

    fetchProducts();
    
    // Cleanup: annuler le fetch et le timeout si le composant est démonté
    return () => {
      isMounted = false;
      abortController.abort();
      if (timeoutId) clearTimeout(timeoutId);
      fetchInProgress.current = false;
    };
  }, [categoryFiltersKey, categoryFilters]); // ✅ Dépendances stables

  // ✅ OPTIMISATION: Filtrage et tri via useMemo (pas de setState)
  const filteredProducts = useMemo(() => {
    if (products.length === 0) return [];
    return applyFiltersAndSort(products, filters.sortBy, genderFilter);
  }, [products, filters.sortBy, genderFilter, applyFiltersAndSort]);

  // ✅ Update sort - Simple state change, filtrage via useMemo
  const updateSort = useCallback((sortBy: string) => {
    setFilters({ sortBy });
    setDisplayCount(12);
  }, []);

  // ✅ Update gender filter - utilise le callback externe si fourni
  const handleGenderChange = useCallback((newGender: 'all' | 'homme' | 'femme') => {
    if (onExternalGenderChange) {
      onExternalGenderChange(newGender);
    } else {
      setInternalGender(newGender);
    }
    setDisplayCount(12);
  }, [onExternalGenderChange]);

  // ✅ Clear filters (reset au tri par défaut)
  const clearFilters = useCallback(() => {
    setFilters({ sortBy: 'newest' });
    if (onExternalGenderChange) {
      onExternalGenderChange('all');
    } else {
      setInternalGender('all');
    }
    setDisplayCount(12);
  }, [onExternalGenderChange]);

  // Afficher seulement les produits demandés (pagination)
  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, displayCount);
  }, [filteredProducts, displayCount]);

  // Vérifier s'il y a plus de produits à charger
  const hasMore = displayCount < filteredProducts.length;

  // ✅ OPTIMISATION: Callbacks mémorisés pour éviter les re-renders des composants enfants
  const viewProduct = useCallback((productId: string): void => {
    router.push(`/product?id=${productId}`);
  }, [router]);

  const handleLoadMore = useCallback(() => {
    setDisplayCount(prev => prev + 12);
  }, []);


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
            onLoadMore={handleLoadMore}
          />
        </div>
      </div>
      <Footer />
    </div>
    </AnimatedPage>
  );
}