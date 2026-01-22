import { ProductsClient } from './c/ProductsClient';
import type { Product } from './u/types';

// Client-side rendering pour éviter les timeouts MongoDB
export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Page Admin Produits - Client Side Rendering
 * Utilise les routes API existantes :
 * - GET /api/products pour récupérer les produits
 * - GET /api/categories pour récupérer les catégories
 */
export default function AdminProductsPage() {
  return <ProductsClient initialProducts={[]} categories={[]} />;
}