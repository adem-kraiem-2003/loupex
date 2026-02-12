// app/search/page.tsx  (ou pages/search.tsx)
'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, Suspense, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '../components/shared/ProductCard'; // ajuste le chemin si besoin
import Footer from '../components/Footer';
import { Package } from 'lucide-react';
import { logger } from '../lib/logger';
import { generateProductTags, extractColorsFromProduct } from '../utils/productUtils'; // ajuste le chemin
import AnimatedPage from '../components/AnimatedPage';
import CategorySkeleton from '../components/CategorySkeleton';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sizes: string[];
  colors: string[];
  images: Array<{ color: string; image: string }>;
  quantity: number;
  createdAt?: string;
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams?.get('q') ?? '';
  const [loading, setLoading] = useState<boolean>(false);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  // ✅ Navigation mémoïsée
  const viewProduct = useCallback((productId: string) => {
    router.push(`/product?id=${productId}`);
  }, [router]);

  // ✅ Pré-calculer les tags et couleurs pour éviter les calculs pendant le rendu
  const productTagsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    filtered.forEach(p => {
      map[p._id] = generateProductTags({
        createdAt: p.createdAt,
        isPromotion: Boolean(p.originalPrice)
      });
    });
    return map;
  }, [filtered]);

  const productColorsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    filtered.forEach(p => {
      map[p._id] = extractColorsFromProduct(p.colors);
    });
    return map;
  }, [filtered]);

  useEffect(() => {
    if (!query) {
      setFiltered([]);
      return;
    }

    const fetchProducts = async () => {
      try {
        setError(null);
        setLoading(true);
        interface ProductsResponse {
          success?: boolean;
          data?: Product[];
        }
        const data = await apiGet<ProductsResponse | Product[]>(API_ROUTES.PRODUCTS.LIST());
        const isApiResponse = (res: ProductsResponse | Product[]): res is ProductsResponse => 
          !Array.isArray(res) && typeof res === 'object';
        
        if (!Array.isArray(data) && isApiResponse(data) && !data.success) {
          setError('Impossible de charger les produits.');
          setFiltered([]);
          return;
        }
        // filtrage côté client
        const q = query.trim().toLowerCase();
        const products = Array.isArray(data) ? data : (isApiResponse(data) ? data.data || [] : []);
        const results = (products || []).filter((p: Product) =>
          p.name && p.name.toLowerCase().includes(q)
        );
        setFiltered(results);
      } catch (err) {
        logger.error('Search products failed', err, '[Search]');
        setError('Erreur réseau.');
        setFiltered([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [query]);

  const clearSearch = () => {
    router.push('/home'); // ou router.back()
  };
  if (loading) {
      return (
        <CategorySkeleton />
      );
    }
  return (
    <AnimatedPage>
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Résultats pour « {query} »
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {loading ? 'Recherche en cours...' : `${filtered.length} résultat(s)`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Package className="mx-auto text-gray-300 mb-6" size={80} />
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Aucun produit trouvé</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Aucun produit ne correspond à votre recherche. Essayez un autre mot-clé.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={clearSearch} className="bg-blue-600 text-white px-4 py-2 rounded-lg">Retour</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(product => {
              return (
                <ProductCard
                  key={product._id}
                  id={product._id}
                  title={product.name}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  images={product.images}
                  stockStatus={product.quantity > 0 ? 'in-stock' : 'out-of-stock'}
                  tags={productTagsMap[product._id]}
                  availableColors={productColorsMap[product._id]}
                  onViewMore={viewProduct}
                  onCardClick={viewProduct}
                />
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
    </AnimatedPage>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <SearchResultsContent />
    </Suspense>
  );
}
