'use client';

import React, { useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ProductCardImage from './ProductCardImage';
import ProductCardTitle from './ProductCardTitle';
import ProductCardPrice from './ProductCardPrice';
import ProductCardSelection from './ProductCardSelection';
import ProductCardButtons from './ProductCardButtons';

interface ProductImage {
  color: string;
  image: string;
}

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  images: ProductImage[];
  stockStatus: 'in-stock' | 'out-of-stock';
  tags?: string[];
  availableColors?: string[];
  category?: string;
  availableSizes?: string[];
  context?: 'home' | 'category' | 'product';
  selectedSize?: string;
  selectedColor?: string;
  priority?: boolean;
  onAddToCart?: () => void;
  onViewMore?: () => void;
  onCardClick?: () => void;
  className?: string;
}

function ProductCard({
  id,
  title,
  price,
  originalPrice,
  images = [],
  stockStatus,
  tags = [],
  availableColors = [],
  category, 
  context = 'category',
  selectedSize,
  selectedColor,
  priority = false,
  onViewMore,
  onCardClick,
  className = ''
}: ProductCardProps) {
  const router = useRouter();

  const isOutOfStock = stockStatus === 'out-of-stock';
  const hasPromotion = !!(originalPrice && price < originalPrice);

  // Mémoriser les images
  const allImages = useMemo(() => {
    return images
      .filter(img => img && img.image)
      .map(img => img.image);
  }, [images]);

  // Transformer les couleurs pour l'affichage
  const colorOptions = useMemo(() => {
    return availableColors.map((color, index) => {
      const [name, code] = color.includes(':') ? color.split(':') : [color, color];
      return {
        name: name || `Couleur ${index + 1}`,
        code: code || color
      };
    });
  }, [availableColors]);

  // Gérer le clic sur la carte
  const handleCardClick = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    if (context === 'home' && onViewMore) {
      onViewMore();
    } else if (onCardClick) {
      onCardClick();
    }
  }, [context, onViewMore, onCardClick]);

  const handleBuyNow = useCallback(() => {
    router.push(`/product?id=${id}`);
  }, [router, id]);

  // Rediriger vers la page produit pour sélection
  const handleAddToCartClick = useCallback(() => {
    router.push(`/product?id=${id}`);
  }, [router, id]);

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 overflow-hidden group flex flex-col ${
        (context !== 'home' || !onViewMore) ? 'cursor-pointer' : ''
      } ${className}`}
      onClick={handleCardClick}
    >
      {/* Image avec carousel */}
      <ProductCardImage
        images={allImages}
        productTitle={title}
        isNew={tags.includes('new')}
        hasPromotion={hasPromotion}
        discountPercentage={hasPromotion ? Math.round(((originalPrice! - price) / originalPrice!) * 100) : undefined}
        stockStatus={stockStatus}
        priority={priority}
      />
       

      {/* Contenu */}
      <div className="p-6 flex flex-col flex-1">
        <ProductCardTitle title={title} />
        {category && (
          <div className="mb-4 flex justify-center w-full">
            <span className="px-3 py-1 text-[10px] uppercase tracking-widest font-medium text-gray-500 bg-gray-50 border border-gray-100 rounded-full transition-colors hover:bg-gray-100 hover:text-gray-800">
              {category}
            </span>
          </div>
        )}
        <ProductCardPrice
          price={price}
          originalPrice={originalPrice}
          hasPromotion={hasPromotion}
        />

        {/* Couleurs */}
        <div className="mb-4 min-h-[32px]">
          {availableColors.length > 0 && (
            <>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm font-medium text-gray-700">Couleurs:</span>
              </div>
              <div className="flex space-x-2">
                {colorOptions.slice(0, 6).map((color, index) => (
                  <div
                    key={index}
                    className="w-6 h-6 rounded-full border-2 border-gray-200 shadow-sm cursor-pointer hover:scale-110 transition-transform duration-200"
                    style={{ backgroundColor: color.code }}
                    title={color.name}
                  />
                ))}
                {availableColors.length > 6 && (
                  <div className="w-6 h-6 rounded-full border-2 border-gray-200 bg-gray-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-600">
                      +{availableColors.length - 6}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <ProductCardSelection
          selectedSize={selectedSize}
          selectedColor={selectedColor}
        />

        <div className="mt-auto">
          <ProductCardButtons
            isOutOfStock={isOutOfStock}
            context={context}
            onViewMore={onViewMore}
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCartClick}
          />
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard, (prev, next) => {
  // ⚡ BOLT OPTIMIZATION: Ignore navigation/action callbacks to prevent
  // unnecessary re-renders when parent components pass new arrow functions.
  // We use explicit prop comparison to avoid re-renders on every parent render.

  // 1. Core data comparison
  if (
    prev.id !== next.id ||
    prev.title !== next.title ||
    prev.price !== next.price ||
    prev.originalPrice !== next.originalPrice ||
    prev.stockStatus !== next.stockStatus ||
    prev.category !== next.category ||
    prev.context !== next.context ||
    prev.selectedSize !== next.selectedSize ||
    prev.selectedColor !== next.selectedColor ||
    prev.priority !== next.priority ||
    prev.className !== next.className
  ) return false;

  // 2. Images comparison (at least check the first image URL and length)
  if (prev.images?.length !== next.images?.length) return false;
  if (prev.images?.[0]?.image !== next.images?.[0]?.image) return false;

  // 3. Simple array comparisons for tags and colors (fast loop)
  const prevTags = prev.tags || [];
  const nextTags = next.tags || [];
  if (prevTags.length !== nextTags.length) return false;
  for (let i = 0; i < prevTags.length; i++) {
    if (prevTags[i] !== nextTags[i]) return false;
  }

  const prevColors = prev.availableColors || [];
  const nextColors = next.availableColors || [];
  if (prevColors.length !== nextColors.length) return false;
  for (let i = 0; i < prevColors.length; i++) {
    if (prevColors[i] !== nextColors[i]) return false;
  }

  return true;
});
