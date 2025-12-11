'use client';

import { Suspense } from "react";
import AnimatedPage from "../../components/AnimatedPage";
import HeroSection from "../../components/herosection";
import { DynamicProductScrollSection } from "../../lib/dynamic-imports";
import HomeLoading from "./loading";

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
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}

/**
 * Client Component pour la page d'accueil
 * Reçoit les données pré-chargées du Server Component
 */
export default function HomeClient({ nouveautes, promotions, vrVente }: HomeClientProps) {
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
