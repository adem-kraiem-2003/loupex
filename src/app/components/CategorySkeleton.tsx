// components/CategorySkeleton.tsx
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

export const CategorySkeleton = memo(() => {
  return (
    <>
      <SkeletonStyles />
      
      <div className="min-h-screen bg-gray-50">
        {/* Header de la page */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                {/* Bouton retour */}
                <div className="flex items-center space-x-2 mb-4 fade-in" style={{ animationDelay: '0.05s' }}>
                  <Skeleton className="w-5 h-5 rounded" delay={0.07} />
                  <Skeleton className="h-4 w-32" delay={0.09} />
                </div>
                
                {/* Titre page */}
                <Skeleton className="h-9 w-64" delay={0.11} />
              </div>
              
              {/* Sélecteur de tri */}
              <div className="flex items-center space-x-3 mt-4 md:mt-0 fade-in" style={{ animationDelay: '0.15s' }}>
                <Skeleton className="h-10 w-40 rounded-lg" delay={0.17} />
              </div>
            </div>
          </div>
        </div>

        {/* Grille des produits */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, cardIndex) => (
              <div 
                key={cardIndex} 
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden fade-in"
                style={{ animationDelay: `${0.2 + cardIndex * 0.08}s` }}
              >
                {/* Image du produit - aspect-square */}
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                  <Skeleton 
                    className="w-full h-full"
                    delay={0.22 + cardIndex * 0.08}
                  />
                </div>

                {/* Contenu de la carte */}
                <div className="p-6 flex flex-col flex-1">
                  
                  {/* Titre - line-clamp-2 */}
                  <div className="space-y-2 mb-4">
                    <Skeleton className="h-5 w-full" delay={0.24 + cardIndex * 0.08} />
                    <Skeleton className="h-5 w-4/5" delay={0.26 + cardIndex * 0.08} />
                  </div>

                  {/* Prix section - avec border-top */}
                  <div className="mb-4 pt-2 border-t border-gray-100">
                    <div className="flex flex-col space-y-2 text-center">
                      <Skeleton className="h-6 w-32 mx-auto" delay={0.28 + cardIndex * 0.08} />
                      <Skeleton className="h-4 w-24 mx-auto" delay={0.3 + cardIndex * 0.08} />
                    </div>
                  </div>

                  {/* Couleurs disponibles */}
                  <div className="mb-4 min-h-[32px]">
                    <Skeleton className="h-4 w-16 mb-2" delay={0.32 + cardIndex * 0.08} />
                    <div className="flex space-x-2">
                      {[...Array(4)].map((_, i) => (
                        <Skeleton 
                          key={i}
                          className="w-6 h-6 rounded-full"
                          delay={0.34 + cardIndex * 0.08 + i * 0.02}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bouton action */}
                  <div className="mt-auto">
                    <Skeleton className="h-12 w-full rounded-lg" delay={0.42 + cardIndex * 0.08} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
});

CategorySkeleton.displayName = 'CategorySkeleton';

export default CategorySkeleton;