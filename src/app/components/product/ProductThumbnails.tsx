'use client';

import { useRef, useState } from 'react';
import OptimizedImage from '../OptimizedImage';
import ImageShimmer from '../ImageShimmer';

interface ProductThumbnailsProps {
  images: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function ProductThumbnails({
  images,
  selectedIndex,
  onSelect,
}: ProductThumbnailsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingStates, setLoadingStates] = useState<Record<number, boolean>>(
    () => images.reduce((acc, _, i) => ({ ...acc, [i]: true }), {})
  );

  const handleLoad = (index: number) => {
    setLoadingStates(prev => ({ ...prev, [index]: false }));
  };

  if (images.length <= 1) return null;

  return (
    <div className="w-full">
      <div className="flex justify-center">
        <div
          ref={containerRef}
          className={`flex gap-3 overflow-x-auto pb-2 px-4 ${
            images.length <= 4 ? 'justify-center max-w-fit' : 'justify-start max-w-full'
          }`}
          style={{
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {images.map((image, index) => {
            if (!image) return null;

            return (
              <button
                key={`thumbnail-${index}-${image}`}
                data-index={index}
                onClick={() => onSelect(index)}
                className={`
                  flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 
                  aspect-square border-2 rounded-lg 
                  overflow-hidden relative
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black
                  transition-all duration-200
                  ${
                    index === selectedIndex
                      ? 'border-black scale-105'
                      : 'border-gray-300 hover:border-gray-500 hover:scale-102'
                  }
                `}
                style={{ scrollSnapAlign: 'center', minWidth: '5rem' }}
                aria-label={`Voir l'image ${index + 1}`}
              >
                <div className="relative w-full h-full p-1">
                  {loadingStates[index] && <ImageShimmer className="rounded-md" />}
                  <OptimizedImage
                    src={image}
                    alt={`Miniature ${index + 1}`}
                    width={96}
                    height={96}
                    sizes="96px"
                    quality={70}
                    className={`w-full h-full object-contain p-2 transition-opacity duration-200 ${
                      loadingStates[index] ? 'opacity-0' : 'opacity-100'
                    }`}
                    onLoad={() => handleLoad(index)}
                    onError={() => handleLoad(index)}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
