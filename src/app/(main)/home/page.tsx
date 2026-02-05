// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeData } from "@/app/lib/server/getProducts";

/**
 * Page d'accueil - Server Component (Optimisé ⚡)
 * Récupère les données sur le serveur pour :
 * 1. Éliminer les waterfalls de fetch côté client
 * 2. Améliorer le LCP (First Contentful Paint)
 * 3. Réduire le JS exécuté au chargement
 */
export default async function HomePage() {
  // Récupération des données en parallèle sur le serveur
  const initialData = await getHomeData();

  return <HomeClient initialData={initialData} />;
}

// ✅ ISR: Revalide la page toutes les 60 secondes au lieu de force-dynamic
export const revalidate = 60;
