// components/ProductSkeleton.tsx
'use client';

import { memo } from 'react';

const SkeletonStyles = () => (
  <style jsx>{`
    @keyframes shimmer-wave {
      0% {
        background-position: -1000px 0;
      }
      100% {
        background-position: 1000px 0;
      }
    }

    @keyframes float-up {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .skeleton {
      background: linear-gradient(to right, #f2f2f2 8%, #ddd 18%, #f2f2f2 33%);
      background-size: 1000px 100%;
      animation: shimmer-wave 1.5s infinite;
      position: relative;
      overflow: hidden;
    }

    .fade-in {
      animation: float-up 0.5s ease-out forwards;
      opacity: 0;
    }

    .fade-in:nth-child(1) { animation-delay: 0.05s; }
    .fade-in:nth-child(2) { animation-delay: 0.1s; }
    .fade-in:nth-child(3) { animation-delay: 0.15s; }
    .fade-in:nth-child(4) { animation-delay: 0.2s; }
    .fade-in:nth-child(5) { animation-delay: 0.25s; }
    .fade-in:nth-child(6) { animation-delay: 0.3s; }
    .fade-in:nth-child(7) { animation-delay: 0.35s; }
    .fade-in:nth-child(8) { animation-delay: 0.4s; }
    .fade-in:nth-child(9) { animation-delay: 0.45s; }
    .fade-in:nth-child(10) { animation-delay: 0.5s; }
  `}</style>
);

const Skeleton = memo(
  ({ 
    className = "",
    delay = 0,
    children = null
  }: { 
    className?: string
    delay?: number
    children?: React.ReactNode
  }) => {
    return (
      <div
        className={`skeleton rounded-lg fade-in ${className}`}
        style={{ 
          animationDelay: `${delay}s`,
          background: 'linear-gradient(to right, #f2f2f2 8%, #ddd 18%, #f2f2f2 33%)',
          backgroundSize: '1000px 100%',
        }}
      >
        {children}
      </div>
    );
  }
);

Skeleton.displayName = 'Skeleton';

export const ProductSkeleton = memo(() => {
  return (
    <>
      <SkeletonStyles />
      
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Grille principale */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* === SECTION IMAGES === */}
            <div className="space-y-4 fade-in" style={{ animationDelay: '0.05s' }}>
              
              {/* Image principale - aspect-square identique à l'élément réel */}
              <div className="relative aspect-square bg-white border border-black overflow-hidden group transition-all duration-300">
                <Skeleton className="w-full h-full" delay={0.1} />
              </div>
              
              {/* Miniatures - Mêmes dimensions que réel (w-20 h-20 sm:w-24 sm:h-24) */}
              {true && (
                <div className="w-full">
                  <div className="flex justify-center">
                    <div className="flex gap-3 px-4 justify-center max-w-fit flex-wrap">
                      {[...Array(4)].map((_, i) => (
                        <Skeleton
                          key={i}
                          className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 aspect-square border-2 rounded-lg overflow-hidden relative"
                          delay={0.15 + i * 0.05}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* === SECTION INFORMATIONS === */}
            <div className="space-y-6 fade-in" style={{ animationDelay: '0.1s' }}>
              
              {/* === ProductDetails Skeleton === */}
              <div className="space-y-6">
                <div className="space-y-3 pb-6 border-b border-black">
                  {/* Brand - text-sm font-medium */}
                  <Skeleton className="h-3 w-24" delay={0.35} />
                  
                  {/* Titre produit - text-3xl font-bold */}
                  <Skeleton className="h-9 w-full" delay={0.4} />
                  
                  {/* Catégorie - text-lg */}
                  <Skeleton className="h-5 w-32" delay={0.42} />

                  {/* Prix - flex avec text-3xl et line-through */}
                  <div className="flex items-baseline space-x-3 pt-2">
                    <Skeleton className="h-8 w-40" delay={0.44} />
                    <Skeleton className="h-6 w-28" delay={0.46} />
                  </div>
                </div>

                {/* Description - text-gray-600 */}
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" delay={0.48} />
                  <Skeleton className="h-4 w-full" delay={0.5} />
                  <Skeleton className="h-4 w-5/6" delay={0.52} />
                  <Skeleton className="h-4 w-4/5" delay={0.54} />
                </div>
              </div>

              {/* === Couleurs Skeleton === */}
              {true && (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-24" delay={0.56} />
                  <div className="flex flex-wrap gap-3">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton 
                        key={i} 
                        className="w-12 h-12 rounded-lg border-2 relative"
                        delay={0.58 + i * 0.03}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* === Tailles Skeleton === */}
              {true && (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-20" delay={0.73} />
                  <div className="grid grid-cols-4 gap-2">
                    {[...Array(4)].map((_, i) => (
                      <Skeleton 
                        key={i} 
                        className="h-12 w-full rounded-lg border"
                        delay={0.75 + i * 0.03}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* === QuantitySelector Skeleton === */}
              <div className="space-y-4">
                <Skeleton className="h-6 w-24" delay={0.87} />
                
                {/* Récréer l'élément réel de QuantitySelector */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200 w-fit">
                    <Skeleton className="w-10 h-10 rounded-lg border border-gray-300" delay={0.89} />
                    <Skeleton className="w-12 h-10 rounded-md" delay={0.91} />
                    <Skeleton className="w-10 h-10 rounded-lg border border-gray-300" delay={0.93} />
                  </div>
                </div>
              </div>

              {/* === Boutons === */}
              <div className="space-y-3 pt-6">
                {/* Bouton principal - py-3 px-4 h-12 */}
                <Skeleton className="w-full h-12 rounded-lg" delay={0.95} />
                
                {/* Boutons secondaires - grid grid-cols-2 */}
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-12 w-full rounded-lg" delay={0.97} />
                  <Skeleton className="h-12 w-full rounded-lg" delay={0.99} />
                </div>
              </div>
            </div>
          </div>

          {/* === DIVIDER === */}
          <div className="border-t border-black my-12 fade-in" style={{ animationDelay: '1.01s' }} />

          {/* === PRODUITS SIMILAIRES === */}
          <div className="border-t border-black bg-black/2">
            <div className="max-w-6xl mx-auto px-4 py-12">
              <div className="space-y-8 fade-in" style={{ animationDelay: '1.03s' }}>
                
                {/* Titre section - text-3xl font-bold */}
                <div className="text-center">
                  <Skeleton className="h-9 w-56 mx-auto" delay={1.05} />
                </div>

                {/* Cartes produits - grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, cardIndex) => (
                    <div key={cardIndex} className="space-y-4 fade-in" style={{ animationDelay: `${1.07 + cardIndex * 0.1}s` }}>
                      {/* Image produit - aspect-square */}
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-white border border-gray-200">
                        <Skeleton 
                          className="w-full h-full"
                          delay={1.09 + cardIndex * 0.1}
                        />
                      </div>

                      {/* Titre */}
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" delay={1.11 + cardIndex * 0.1} />
                        <Skeleton className="h-3 w-5/6" delay={1.13 + cardIndex * 0.1} />
                      </div>

                      {/* Prix - flex gap-2 */}
                      <div className="flex gap-2">
                        <Skeleton className="h-6 w-24" delay={1.15 + cardIndex * 0.1} />
                        <Skeleton className="h-6 w-20" delay={1.17 + cardIndex * 0.1} />
                      </div>

                      {/* Couleurs - flex gap-2 */}
                      <div className="flex gap-2">
                        {[...Array(3)].map((_, i) => (
                          <Skeleton 
                            key={i}
                            className="w-8 h-8 rounded-full border-2"
                            delay={1.19 + i * 0.02}
                          />
                        ))}
                      </div>

                      {/* Bouton - w-full h-10 */}
                      <Skeleton className="w-full h-10 rounded-lg" delay={1.25 + cardIndex * 0.1} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
});

ProductSkeleton.displayName = 'ProductSkeleton';

export default ProductSkeleton;