// src/app/(main)/home/page.tsx
import { getHomeDataServer } from "@/app/lib/server/getProducts";
import HomeClient from "./HomeClient";

/**
 * Page d'accueil - Server Side Rendering avec ISR
 * Récupère les données directement depuis MongoDB pour éliminer les cascades d'appels API.
 */
export default async function HomePage() {
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les heures (ISR)
export const revalidate = 3600;
