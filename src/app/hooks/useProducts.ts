// hooks/useProducts.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import { API_ROUTES, apiGet } from "../lib/api-routes";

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

// ✅ Cache simple pour éviter les refetch inutiles
let cachedProducts: Product[] | null = null;
let cachedVrVente: Product[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 60000; // 1 minute

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(cachedProducts || []);
  const [vrVente, setVrVente] = useState<Product[]>(cachedVrVente || []);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    // ✅ Vérifier le cache d'abord
    const now = Date.now();
    if (cachedProducts && cachedVrVente && (now - cacheTimestamp) < CACHE_DURATION) {
      setProducts(cachedProducts);
      setVrVente(cachedVrVente);
      setLoading(false);
      return;
    }

    try {
      interface ProductsResponse {
        data?: Product[];
      }
      interface VRVenteResponse {
        data?: Product[];
      }
      
      // Fetch en parallèle: produits + VRVente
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
      
      // ✅ Mettre en cache
      cachedProducts = productList;
      cachedVrVente = vrVenteList;
      cacheTimestamp = now;
      
      setProducts(productList);
      setVrVente(vrVenteList);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(errorMessage);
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
