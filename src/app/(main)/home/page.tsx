// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getProducts, getVRVente, processProducts } from "@/app/lib/server/getProducts";
import { logger } from "@/app/lib/logger";

/**
 * 🖥️ Page d'accueil - Server Component
 * ✅ Récupère les données sur le serveur (Parallel Fetch)
 * ✅ Utilise ISR (Incremental Static Regeneration)
 * ✅ Élimine le waterfall de fetch côté client
 */
export default async function HomePage() {
  try {
    // 1. Fetch des données en parallèle sur le serveur
    const [allProducts, vrVenteProducts] = await Promise.all([
      getProducts(50),
      getVRVente()
    ]);

    // 2. Traitement des données (nouveautés, promotions, etc.)
    const { nouveautes, promotions } = processProducts(allProducts);

    // VRVente: si aucun configuré, fallback sur les 6 premiers produits
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    // 3. Préparer les données initiales pour le client
    const initialData = {
      nouveautes: nouveautes.map(p => ({ ...p, _id: p._id.toString() })),
      promotions: promotions.map(p => ({ ...p, _id: p._id.toString() })),
      vrVente: vrVente.map(p => ({ ...p, _id: p._id.toString() })),
      isLoading: false,
      error: null
    };

    return <HomeClient initialData={initialData} />;
  } catch (error) {
    logger.error('HomePage Server-side fetch failed', error, '[HomePage]');

    // Fallback: Laisser le client essayer de fetcher s'il y a une erreur serveur
    return <HomeClient />;
  }
}

export const revalidate = 60; // Revalidate the whole page every minute
