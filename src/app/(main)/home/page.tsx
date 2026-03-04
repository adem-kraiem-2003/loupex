// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "../../lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering avec Hydratation
 * Récupère les données côté serveur pour un affichage instantané (LCP optimisé)
 */
export default async function HomePage() {
  // Récupération des données côté serveur avec cache
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les heures (ISR)
export const revalidate = 3600;