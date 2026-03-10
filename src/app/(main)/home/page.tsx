// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "../../lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering avec Hydratation
 * Les données sont récupérées sur le serveur via direct MongoDB access
 * et passées au HomeClient pour une navigation instantanée.
 */
export default async function HomePage() {
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les heures (ISR)
export const revalidate = 3600;
