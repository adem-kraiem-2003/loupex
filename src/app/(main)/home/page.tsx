// src/app/(main)/home/page.tsx
import HomeClient from "./HomeClient";

/**
 * Page d'accueil - Client Side Rendering
 * Utilise les routes API existantes :
 * - GET /api/vrvente pour les produits VRVente
 * - GET /api/products pour nouveautés et promotions (filtrage côté client)
 */
export default function HomePage() {
  return <HomeClient />;
}

export const dynamic = 'force-dynamic';