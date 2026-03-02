// src/app/(main)/home/page.tsx
import { getHomeDataServer } from "../../lib/server/getProducts";
import HomeClient from "./HomeClient";

/**
 * Page d'accueil - Server Side Rendering avec ISR
 * Récupère les données directement depuis MongoDB côté serveur
 */
export default async function HomePage() {
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// ISR: Revalidation toutes les heures
export const revalidate = 3600;
