// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "@/app/lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering (Optimized)
 * Récupère les données sur le serveur pour éviter les cascades client-side
 * Améliore le LCP et le SEO
 */
export default async function HomePage() {
  // Récupération des données côté serveur
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

export const dynamic = 'force-dynamic';
