import React, { useState, useCallback, useMemo, useEffect, memo } from 'react';
import OptimizedImage from '../OptimizedImage';
import ImageShimmer from '../ImageShimmer';

interface ProductCarouselProps {
  images: string[];
  productTitle: string;
  className?: string;
  // Nouvelles props pour les badges
  isNew?: boolean;
  hasPromotion?: boolean;
  discountPercentage?: number;
  stockStatus?: 'in-stock' | 'out-of-stock';
  priority?: boolean; // Pour LCP - charger en priorité
}

const ProductCarousel = memo(function ProductCarousel({ 
  images, 
  productTitle, 
  className = '',
  isNew = false,
  hasPromotion = false,
  discountPercentage = 0,
  stockStatus = 'in-stock',
  priority = false
}: ProductCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());
  const [isHovering, setIsHovering] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const validImages = useMemo(() => {
    return images.filter(img => img && typeof img === 'string');
  }, [images]);

  const shouldDisplayCarousel = validImages.length > 1;
  const isOutOfStock = stockStatus === 'out-of-stock';

  // Auto-play lors du hover (desktop uniquement)
  useEffect(() => {
    if (!shouldDisplayCarousel || !isHovering) return;

    const isTouchDevice = () => {
      return (
        (typeof window !== 'undefined' && ('ontouchstart' in window)) ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)
      );
    };

    if (isTouchDevice()) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % validImages.length);
    }, 1200);

    return () => clearInterval(interval);
  }, [isHovering, shouldDisplayCarousel, validImages.length]);

  const handleImageError = useCallback((index: number) => {
    setImageErrors(prev => new Set(prev).add(index));
  }, []);

  const hasImageError = imageErrors.has(currentIndex);

  // Déterminer les badges à afficher (max 2)
  const badges = useMemo(() => {
    const result = [];
    
    // Priorité 1: Rupture de stock
    if (isOutOfStock) {
      result.push({ 
        text: 'RUPTURE', 
        color: 'bg-white text-black border border-black'
      });
    }
    
    // Priorité 2: Promotion
    if (hasPromotion && !isOutOfStock) {
      const discount = discountPercentage || 0;
      result.push({ 
        text: `-${discount}%`, 
        color: 'bg-black text-white'
      });
    }
    
    // Priorité 3: Nouveau
    if (isNew && !isOutOfStock && result.length < 2) {
      result.push({ 
        text: 'NOUVEAU', 
        color: 'bg-black text-white'
      });
    }
    
    return result.slice(0, 2); // Maximum 2 badges
  }, [isOutOfStock, hasPromotion, discountPercentage, isNew]);

  // Contenu de l'image (réutilisable)
  const renderImageContent = () => (
    <div className="relative w-full h-full overflow-hidden">
      {shouldDisplayCarousel ? (
        // Mode carrousel
        validImages.map((img, idx) => {
          // OPTIMIZATION: Only render the current image and the rest only when hovering
          // This reduces DOM size and memory usage significantly for large grids
          if (!isHovering && idx !== currentIndex) return null;

          return (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${
                idx === currentIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
            {isImageLoading && idx === currentIndex && <ImageShimmer className="absolute inset-0" />}
            {hasImageError && idx === currentIndex ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <span className="text-gray-400 text-sm">Image non disponible</span>
              </div>
            ) : (
              <OptimizedImage
                src={img}
                alt={`${productTitle} - Image ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
                priority={priority && idx === 0}
                loading={priority && idx === 0 ? 'eager' : 'lazy'}
                quality={60}
                className={`w-full h-full object-contain p-4 transition-opacity duration-300 ${
                  isImageLoading && idx === currentIndex ? 'opacity-0' : 'opacity-100'
                }`}
                onError={() => handleImageError(idx)}
                onLoad={() => {
                  if (idx === currentIndex) {
                    setIsImageLoading(false);
                  }
                }}
              />
            )}
          </div>
          );
        })
      ) : (
        // Mode image unique
        <>
          {isImageLoading && <ImageShimmer className="absolute inset-0" />}
          <OptimizedImage
            src={validImages[0] || '/placeholder-product.png'}
            alt={productTitle}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            quality={60}
            className={`w-full h-full object-contain p-4 transition-opacity duration-300 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onError={() => handleImageError(0)}
            onLoad={() => setIsImageLoading(false)}
          />
        </>
      )}
    </div>
  );

  return (
    <div
      className={`relative aspect-square bg-gray-50 overflow-hidden rounded-lg group ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        setCurrentIndex(0);
      }}
    >
      {renderImageContent()}

      {/* Badges positionnés en haut à gauche */}
      {badges.length > 0 && (
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {badges.map((badge, index) => (
            <div
              key={index}
              className={`${badge.color} px-3 py-1 rounded text-xs font-semibold tracking-wide uppercase animate-fadeIn`}
              style={{
                animationDelay: `${index * 100}ms`
              }}
            >
              {badge.text}
            </div>
          ))}
        </div>
      )}

      {/* Indicateur de pagination sous forme de points (visible au hover uniquement sur desktop) */}
      {shouldDisplayCarousel && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 hidden md:flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {validImages.map((_, idx) => (
            <div
              key={idx}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex 
                  ? 'bg-black w-6' 
                  : 'bg-black/40'
              }`}
            />
          ))}
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
});

ProductCarousel.displayName = 'ProductCarousel';

export default ProductCarousel;