// hooks/useProducts.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import { API_ROUTES, apiGet } from "../lib/api-routes";
import { 
  getCachedData, 
  setCachedData, 
  isCacheValid,
  CACHE_CONFIG 
} from "../lib/cache-utils";

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
}

export function useProducts() {
  // 🔧 Initialiser depuis sessionStorage si disponible et valide
  const [products, setProducts] = useState<Product[]>(() => {
    if (isCacheValid(CACHE_CONFIG.KEYS.PRODUCTS, CACHE_CONFIG.DURATIONS.PRODUCTS)) {
      return getCachedData<Product[]>(CACHE_CONFIG.KEYS.PRODUCTS) || [];
    }
    return [];
  });
  
  const [vrVente, setVrVente] = useState<Product[]>(() => {
    if (isCacheValid(CACHE_CONFIG.KEYS.VRVENTE, CACHE_CONFIG.DURATIONS.VRVENTE)) {
      return getCachedData<Product[]>(CACHE_CONFIG.KEYS.VRVENTE) || [];
    }
    return [];
  });
  
  const [loading, setLoading] = useState(() => {
    // Loading = false si les deux caches sont valides
    return !(
      isCacheValid(CACHE_CONFIG.KEYS.PRODUCTS, CACHE_CONFIG.DURATIONS.PRODUCTS) &&
      isCacheValid(CACHE_CONFIG.KEYS.VRVENTE, CACHE_CONFIG.DURATIONS.VRVENTE)
    );
  });
  
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    // ✅ Vérifier le cache sessionStorage
    const cacheValid = 
      isCacheValid(CACHE_CONFIG.KEYS.PRODUCTS, CACHE_CONFIG.DURATIONS.PRODUCTS) &&
      isCacheValid(CACHE_CONFIG.KEYS.VRVENTE, CACHE_CONFIG.DURATIONS.VRVENTE);
    
    if (cacheValid) {
      const cachedProducts = getCachedData<Product[]>(CACHE_CONFIG.KEYS.PRODUCTS);
      const cachedVrVente = getCachedData<Product[]>(CACHE_CONFIG.KEYS.VRVENTE);
      
      if (cachedProducts && cachedVrVente) {
        console.log('📦 [useProducts] Loaded from cache (valid for ' + 
          Math.round(CACHE_CONFIG.DURATIONS.PRODUCTS / 60000) + 'min)');
        setProducts(cachedProducts);
        setVrVente(cachedVrVente);
        setLoading(false);
        return;
      }
    }

    try {
      interface ProductsResponse {
        data?: Product[];
      }
      interface VRVenteResponse {
        data?: Product[];
      }
      
      console.log('🌐 [useProducts] Fetching from API...');
      
      // Fetch en parallèle: produits + VRVente (respecte Cache-Control HTTP)
      const [productsData, vrVenteData] = await Promise.all([
        apiGet<ProductsResponse | Product[]>(API_ROUTES.PRODUCTS.LIST() + '?limit=50'),
        apiGet<VRVenteResponse>(API_ROUTES.VRVENTE.GET()).catch(() => ({ data: [] as Product[] })),
      ]);

      const isProductsResponse = (res: ProductsResponse | Product[]): res is ProductsResponse => 
        !Array.isArray(res) && typeof res === 'object';
      
      const productList = Array.isArray(productsData) 
        ? productsData 
        : (isProductsResponse(productsData) ? productsData.data || [] : []);
      const vrVenteList = vrVenteData.data || [];
      
      // 🔧 Mettre en cache dans sessionStorage avec le système centralisé
      setCachedData(CACHE_CONFIG.KEYS.PRODUCTS, productList);
      setCachedData(CACHE_CONFIG.KEYS.VRVENTE, vrVenteList);
      
      setProducts(productList);
      setVrVente(vrVenteList);
      
      console.log('✅ [useProducts] Data cached (expires in ' + 
        Math.round(CACHE_CONFIG.DURATIONS.PRODUCTS / 60000) + 'min)');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(errorMessage);
      console.error('❌ [useProducts] Error:', errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // 👉 Règles métier (tu peux les modifier facilement ici)
  const nouveautes = products
    .filter((p) => p.createdAt)
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 10); // 10 derniers produits

  const promotions = products.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  // ✅ VRVente: produits sélectionnés par l'admin (remplace tendances)
  // Si aucun produit VRVente configuré, fallback sur les 6 premiers
  const vrVenteProducts = vrVente.length > 0 ? vrVente : products.slice(0, 6);

  return { 
    products, 
    nouveautes, 
    promotions, 
    vrVente: vrVenteProducts, 
    // Garder tendances pour compatibilité (deprecated)
    tendances: vrVenteProducts,
    loading, 
    error 
  };
}
