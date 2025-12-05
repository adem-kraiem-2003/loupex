/**
 * Configuration du cache Next.js
 * Optimise la performance avec ISR et révalidation intelligente
 */

export const CACHE_CONFIG = {
  // Pages publiques - cache très court, révalidation rapide
  PUBLIC_PAGES: {
    revalidate: 300, // 5 minutes
    tags: ['public-page']
  },

  // Produits - cache moyen
  PRODUCTS: {
    revalidate: 3600, // 1 heure
    tags: ['products']
  },

  // Catégories - cache long
  CATEGORIES: {
    revalidate: 86400, // 1 jour
    tags: ['categories']
  },

  // Commandes utilisateur - pas de cache
  ORDERS: {
    revalidate: 0, // Pas de cache
    tags: ['orders']
  },

  // Utilisateurs - pas de cache
  USER: {
    revalidate: 0,
    tags: ['user']
  },
};

/**
 * Headers de cache HTTP optimisés
 */
export const CACHE_HEADERS = {
  // Assets statiques (JS, CSS, images)
  STATIC_ASSETS: 'public, max-age=31536000, immutable',

  // Produits (peut changer mais pas fréquemment)
  PRODUCTS: 'public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400',

  // Catégories (changement rare)
  CATEGORIES: 'public, max-age=86400, s-maxage=172800, stale-while-revalidate=604800',

  // Pages dynamiques (peut changer fréquemment)
  DYNAMIC: 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600',

  // API sensibles (pas de cache)
  NO_CACHE: 'no-store, must-revalidate, max-age=0',

  // Données utilisateur privées
  PRIVATE: 'private, max-age=0, must-revalidate',
};

/**
 * Exemple d'utilisation dans les API routes:
 * 
 * import { CACHE_HEADERS } from '@/next-cache.config';
 * 
 * export async function GET(request) {
 *   const response = new NextResponse(data);
 *   response.headers.set('Cache-Control', CACHE_HEADERS.PRODUCTS);
 *   return response;
 * }
 */
