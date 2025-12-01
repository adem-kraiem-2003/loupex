// src/app/(main)/home/page.tsx
"use client";

import { Suspense } from "react";
import { useProducts } from "../../hooks/useProducts";
import AnimatedPage from "../../components/AnimatedPage";
import HeroSection from "../../components/herosection";
import { DynamicProductScrollSection } from "../../lib/dynamic-imports";
import  HomeLoading  from "./loading";


export default function HomePage() {
  const { nouveautes, promotions, vrVente, loading, error } = useProducts();

  if (loading) {
    return <HomeLoading />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-semibold mb-4">Une erreur est survenue</h2>
        <p className="text-gray-600 mb-8">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800"
        >
          Réessayer
        </button>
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