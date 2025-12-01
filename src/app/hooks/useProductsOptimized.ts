'use client';

/**
 * 📱 CLIENT HOOK - useProducts
 * 
 * ✅ Wrapper client autour des données serveur
 * ✅ Utilise `use()` pour déballer les Promises serveur
 * ✅ Réduit la charge côté client
 * ✅ Compatible avec Suspense
 */

import { use } from 'react';
import type { Product } from '@/app/lib/server/getProducts';

interface UseProductsResult {
  products: Product[];
  nouveautes: Product[];
  promotions: Product[];
  tendances: Product[];
}

/**
 * Hook client qui déballe une Promise de données serveur
 * Doit être appelée dans un Server Component ou avec Suspense
 */
export function useProducts(productsPromise: Promise<Product[]>): UseProductsResult {
  const products = use(productsPromise);

  const nouveautes = products
    .filter((p) => p.createdAt)
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 10);

  const promotions = products.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  const tendances = products.slice(0, 6);

  return { products, nouveautes, promotions, tendances };
}

/**
 * Hook pour déballer un produit unique
 */
export function useProduct(productPromise: Promise<Product | null>) {
  return use(productPromise);
}
