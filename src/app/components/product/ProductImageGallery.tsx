'use client';

import { useRef, useState, useEffect, memo, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OptimizedImage from '../OptimizedImage';
import ImageShimmer from '../ImageShimmer';

interface ProductImageGalleryProps {
  images: string[];
  selectedIndex: number;
  productName: string;
  colorName?: string;
  isColorChanging?: boolean;
  isLCP?: boolean; // ✅ P1: Flag pour image LCP
  onImageChange: (index: number) => void;
  onPrevImage: () => void;
  onNextImage: () => void;
}

function ProductImageGallery({
  images,
  selectedIndex,
  productName,
  colorName,
  isColorChanging = false,
  isLCP = true, // ✅ Par défaut true car c'est l'image principale
  onImageChange,
  onPrevImage,
  onNextImage,
}: ProductImageGalleryProps) {
  // ✅ P1: Forcer priority pour la première image au premier rendu
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const shouldPrioritize = isLCP && selectedIndex === 0 && !hasLoadedOnce;
  
  const [isLoading, setIsLoading] = useState(true);
  const mainImageRef = useRef<HTMLDivElement>(null);

  const currentImage = images[selectedIndex] || 'https://via.placeholder.com/500x500/ffffff/000000?text=Aucune+Image';

  // ✅ P2: useCallback pour handler stable
  const handleImageLoad = useCallback(() => {
    setIsLoading(false);
    setHasLoadedOnce(true); // Marquer comme chargé pour désactiver priority après
  }, []);

  // Déclencher le loading quand l'image change
  useEffect(() => {
    setIsLoading(true);
  }, [selectedIndex]);

  return (
    <div className="space-y-4" ref={mainImageRef}>
      {/* Image principale - LCP */}
      <div
        className={`relative aspect-square bg-white border overflow-hidden group transition-all duration-300 ${
          isColorChanging ? 'border-blue-500 border-2 shadow-lg' : 'border-black'
        }`}
      >
        {isLoading && <ImageShimmer />}

        {/* ✅ P1: Image LCP optimisée - priority + fetchPriority + dimensions fixes */}
        <OptimizedImage
          key={`main-${currentImage}`}
          src={currentImage}
          alt={`${productName} - ${colorName || 'Image'}`}
          width={420} // ✅ P5: Réduit de 500 à 420 (affiché 329x413)
          height={420}
          quality={75} // ✅ P5: Réduire qualité de 80 à 75 (-15% taille)
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 420px" // ✅ Sizes précis
          priority={shouldPrioritize} // ✅ P1: Priority pour première image seulement
          loading={shouldPrioritize ? 'eager' : 'lazy'} // ✅ P1: Eager pour LCP
          className={`w-full h-full object-contain p-6 transition-all duration-300 group-hover:scale-105 ${
            isLoading ? 'opacity-0' : 'opacity-100'
          }`}
          onLoad={handleImageLoad}
        />

        {/* Navigation */}
        {images.length > 1 && (
          <>
            <button
              onClick={onPrevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all"
              aria-label="Image précédente"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={onNextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all"
              aria-label="Image suivante"
            >
              <ChevronRight size={18} />
            </button>

            {/* Indicateurs */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => onImageChange(index)}
                  className={`w-2 h-2 rounded-lg border border-black transition-all ${
                    index === selectedIndex ? 'bg-black' : 'bg-white'
                  }`}
                  aria-label={`Aller à l'image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ✅ memo avec comparateur pour éviter re-renders sur navigation d'images
export default memo(ProductImageGallery, (prev, next) => 
  prev.selectedIndex === next.selectedIndex && 
  prev.images.length === next.images.length &&
  prev.isColorChanging === next.isColorChanging
);