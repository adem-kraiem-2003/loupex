// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";
import { getHomeDataServer } from "../../lib/server/getProducts";

/**
 * Page d'accueil - Server Side Rendering avec Hydratation
 * Les données sont récupérées sur le serveur via direct MongoDB
 * puis passées au client pour une interactivité immédiate sans waterfall.
 */
export default async function HomePage() {
  const homeData = await getHomeDataServer();

  return <HomeClient initialData={homeData} />;
}

export const dynamic = 'force-dynamic';