// src/app/(main)/home/page.tsx
import { getHomeDataServer } from "../../lib/server/getProducts";
import HomeClient from "./HomeClient";

/**
 * Page d'accueil - Server Side Rendering (SSR) avec hydratation client
 * Les données sont récupérées côté serveur via getHomeDataServer
 * et passées au composant client HomeClient pour une navigation rapide.
 */
export default async function HomePage() {
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les heures (3600 secondes)
export const revalidate = 3600;
