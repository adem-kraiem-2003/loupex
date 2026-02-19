// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "../../lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering avec Hydratation
 * ⚡ OPTIMISATION Bolt :
 * 1. Récupération des données côté serveur via getHomeDataServer (accès direct DB)
 * 2. Passage des données au composant client via initialData
 * 3. Élimination du temps de chargement initial et des appels API côté client
 * 4. Utilisation de l'ISR (Incremental Static Regeneration) pour une performance maximale
 */
export default async function HomePage() {
  // Récupération des données directement sur le serveur
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// ✅ ISR : Revalidation toutes les 5 minutes pour garder les produits à jour
// tout en servant la page depuis le cache pour une vitesse éclair.
export const revalidate = 300;
