// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "../../lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering avec Hydratation
 * Les données sont récupérées côté serveur via getHomeDataServer (direct DB)
 * et passées au HomeClient pour une expérience sans chargement initial.
 */
export default async function HomePage() {
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les heures (correspond à unstable_cache dans getHomeDataServer)
export const revalidate = 3600;
