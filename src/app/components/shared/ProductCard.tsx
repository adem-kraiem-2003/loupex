'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { ShoppingCart, Eye, CreditCard } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ProductSelectionModal from './productmodel'; // Import du modal
import ProductCarousel from './productcasserool';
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
  availableSizes?: string[]; // Ajout des tailles disponibles
  context?: 'home' | 'category' | 'product';
  selectedSize?: string;
  selectedColor?: string;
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
  availableSizes=['36', '37', '38', '39', '40', '41', '42'], 
  context = 'category',
  selectedSize,
  selectedColor,
  onAddToCart,
  onViewMore,
  onCardClick,
  className = ''
}: ProductCardProps) {
  console.log("Tailles reçues par ProductCard:", availableSizes); 
  const { addToCart } = useCart();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const isOutOfStock = stockStatus === 'out-of-stock';
  const hasPromotion = !!(originalPrice && price < originalPrice);
  const displayPrice = hasPromotion ? price : originalPrice ?? price;

  // Mémoriser les images
  const allImages = useMemo(() => {
    return images
      .filter(img => img && img.image)
      .map(img => img.image);
  }, [images]);

  const mainImageUrl = allImages.length > 0
    ? allImages[0]
    : 'https://via.placeholder.com/400x400?text=Image+Non+Disponible';

  // Transformer les couleurs pour le modal
  const colorOptions = useMemo(() => {
    return availableColors.map((color, index) => {
      // Si format "nom:#code"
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

  const handleViewProduct = useCallback(() => {
    router.push(`/product?id=${id}`);
  }, [router, id]);

  // Ouvrir le modal au lieu d'ajouter directement
  const handleAddToCartClick = useCallback(() => {
    // Si déjà sélectionné (contexte product), ajouter directement
    if (selectedSize && selectedColor) {
      addToCart({
        id,
        title,
        price: displayPrice,
        imageUrl: mainImageUrl,
        size: selectedSize,
        color: selectedColor
      });
      if (onAddToCart) onAddToCart();
    } else {
      // Sinon, ouvrir le modal
      setIsModalOpen(true);
    }
  }, [selectedSize, selectedColor, id, title, displayPrice, mainImageUrl, addToCart, onAddToCart]);

  // Confirmer la sélection du modal
  const handleModalConfirm = useCallback((size: string, color: string) => {
    addToCart({
      id,
      title,
      price: displayPrice,
      imageUrl: mainImageUrl,
      size,
      color
    });
    if (onAddToCart) onAddToCart();
  }, [id, title, displayPrice, mainImageUrl, addToCart, onAddToCart]);

  // Déterminer le bouton selon contexte
  const renderActionButton = () => {
    if (isOutOfStock) {
      return (
        <button
          disabled
          className="w-full bg-gray-200 text-gray-500 py-3 px-4 rounded-lg font-medium cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <span>Non disponible</span>
        </button>
      );
    }
    
    switch (context) {
      case 'home':
        return (
          <button
            onClick={onViewMore}
            className="w-full bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-800"
          >
            <Eye size={18} className="md:hidden mr-2 flex-shrink-0" />
            <Eye 
              size={18} 
              className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
            />
            <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">Voir plus</span>
          </button>
        );
        
      case 'product':
        return (
          <div className="space-y-2">
            <button
              onClick={handleBuyNow}
              className="w-full bg-black text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-900"
            >
              <CreditCard size={18} className="md:hidden mr-2 flex-shrink-0" />
              <CreditCard 
                size={18} 
                className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
              />
              <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">Acheter maintenant</span>
            </button>
            <button
              onClick={handleAddToCartClick}
              className="w-full bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-800"
            >
              <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
              <ShoppingCart 
                size={18} 
                className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
              />
              <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">Ajouter au panier</span>
            </button>
          </div>
        );
        
      case 'category':
      default:
        return (
          <button
            onClick={handleAddToCartClick}
            className="w-full bg-black text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-900"
          >
            <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
            <ShoppingCart 
              size={18} 
              className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
            />
            <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">Ajouter au panier</span>
          </button>
        );
    }
  };

  return (
    <>
      <div 
        className={`bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 overflow-hidden group flex flex-col ${
          (context !== 'home' || !onViewMore) ? 'cursor-pointer' : ''
        } ${className}`}
        onClick={handleCardClick}
      >
        {/* Container Image */}
        <ProductCarousel
          images={allImages}
          productTitle={title}
          className="border border-gray-100"
          isNew={tags.includes('new')}
          hasPromotion={hasPromotion}
          discountPercentage={hasPromotion ? Math.round(((originalPrice! - price) / originalPrice!) * 100) : undefined}
          stockStatus={stockStatus}
        />

        {/* Contenu */}
        <div className="p-6 flex flex-col flex-1">
          <h3 className="font-heading font-bold text-gray-900 mb-4 line-clamp-2 text-xl leading-snug text-center">
            {title}
          </h3>
          
          <div className="mb-4 pt-2 border-t border-gray-100">
            {hasPromotion ? (
              <div className="flex flex-col space-y-2 text-center">
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-xl font-bold text-blue-600">
                    {price.toFixed(2)} TND
                  </span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-sm text-gray-400 line-through font-medium">
                    {originalPrice!.toFixed(2)} TND
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <span className="text-xl font-bold text-blue-600">
                  {price.toFixed(2)} TND
                </span>
              </div>
            )}
          </div>
          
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
          
          {(selectedSize || selectedColor) && (
            <div className="mb-4 p-2 bg-gray-50 rounded-lg">
              {selectedSize && (
                <div className="text-xs text-gray-600">
                  Taille: <span className="font-medium">{selectedSize}</span>
                </div>
              )}
              {selectedColor && (
                <div className="text-xs text-gray-600">
                  Couleur: <span className="font-medium">{selectedColor}</span>
                </div>
              )}
            </div>
          )}
          
          <div className="mt-auto">
            {renderActionButton()}
          </div>
        </div>
      </div>

      {/* Modal de sélection */}
      <ProductSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productName={title}
        productImage={mainImageUrl}
        availableSizes={availableSizes}
        availableColors={colorOptions}
        onConfirm={handleModalConfirm}
        onViewMore={handleViewProduct}
      />
    </>
  );
}

export default React.memo(ProductCard);