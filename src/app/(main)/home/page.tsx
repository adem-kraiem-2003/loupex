// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "@/app/lib/server/getProducts";

/**
 * 🚀 PAGE D'ACCUEIL OPTIMISÉE (SSR)
 *
 * ✅ Récupération des données côté serveur via getHomeDataServer
 * ✅ Passage des données au HomeClient pour hydratation immédiate
 * ✅ Élimine le "loading flash" et améliore le LCP
 */
export default async function HomePage() {
  // Récupérer les données directement depuis MongoDB
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// Revalider toutes les heures (ISR)
export const revalidate = 3600;
