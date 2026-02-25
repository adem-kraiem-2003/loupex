// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "@/app/lib/server/getProducts";

/**
 * Page d'accueil - Server Component (SSR/ISR)
 * ⚡ OPTIMISATION BOLT:
 * 1. Migration vers Server Component pour éliminer le waterfall JS client.
 * 2. Accès direct à MongoDB via getHomeDataServer pour supprimer l'overhead API interne.
 * 3. Hydratation immédiate du HomeClient via la prop initialData.
 */
export default async function HomePage() {
  // Récupérer toutes les données nécessaires en une seule requête serveur
  const homeData = await getHomeDataServer();

  return <HomeClient initialData={homeData} />;
}

// ISR: Revalider la page toutes les 3600 secondes (1 heure)
// Permet un chargement instantané depuis le cache Edge tout en gardant les données à jour.
export const revalidate = 3600;
