'use client';

import { Suspense } from "react";
import AnimatedPage from "../../components/AnimatedPage";
import HeroSection from "../../components/herosection";
import { DynamicProductScrollSection } from "../../lib/dynamic-imports";
import HomeLoading from "./loading";
import { useHomeData } from "../../hooks/useHomeData";

/**
 * Interface pour les données initiales (SSR)
 */
interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
}

interface HomeClientProps {
  initialData?: {
    nouveautes: Product[];
    promotions: Product[];
    vrVente: Product[];
  };
}

/**
 * Client Component pour la page d'accueil
 * ⚡ OPTIMISATION: Supporte l'hydratation immédiate via initialData
 */
export default function HomeClient({ initialData }: HomeClientProps) {
  // Utilise le hook avec les données initiales fournies par le serveur
  const { nouveautes, promotions, vrVente, isLoading, error } = useHomeData(initialData);

  if (isLoading) {
    return <HomeLoading />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <main>
        <Suspense fallback={<HomeLoading />}>
          <HeroSection
            title="Bienvenue chez Loupex"
            title2="Bienvenue chez "
            subtitle="Découvrez notre collection exclusive de vêtements premium"
            primaryPath="/collection"
            secondaryPath="/nouveautes"
          />

          <div className="container mx-auto px-4">
            <DynamicProductScrollSection
              id="nouveautes"
              title="Nouveautés"
              products={nouveautes}
              className="mb-12"
            />

            <DynamicProductScrollSection
              title="Top Ventes"
              products={vrVente}
              className="mb-12"
            />

            <DynamicProductScrollSection
              title="Promotions"
              products={promotions}
              className="mb-12"
            />
          </div>
        </Suspense>
      </main>
    </AnimatedPage>
  );
}
