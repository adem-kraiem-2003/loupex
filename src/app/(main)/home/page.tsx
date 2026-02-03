// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeData } from "../../lib/server/homeData";

/**
 * Page d'accueil - Server Side Data Fetching (Bolt ⚡ Optimized)
 * Récupère les données directement sur le serveur pour éliminer les waterfalls
 * et améliorer le LCP.
 */
export default async function HomePage() {
  // Récupération des données en parallèle sur le serveur
  const initialData = await getHomeData();

  return <HomeClient initialData={initialData} />;
}

// Revalidation toutes les 5 minutes (300 secondes) pour garder la page fraîche
export const revalidate = 300;