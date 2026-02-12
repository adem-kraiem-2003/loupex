'use client';

import { memo } from 'react';
import { Eye, ShoppingCart, CreditCard } from 'lucide-react';

interface ProductCardButtonsProps {
  id: string;
  isOutOfStock: boolean;
  context: 'home' | 'category' | 'product';
  onViewMore?: (id: string) => void;
  onBuyNow?: (id: string) => void;
  onAddToCart?: (id: string) => void;
}

/**
 * Composant de boutons pour la ProductCard
 * Optimisé pour éviter les re-renders inutiles
 */
function ProductCardButtons({
  id,
  isOutOfStock,
  context,
  onViewMore,
  onBuyNow,
  onAddToCart
}: ProductCardButtonsProps) {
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

  if (context === 'home') {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onViewMore?.(id);
        }}
        className="w-full bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-700 active:text-white"
      >
        <Eye size={18} className="md:hidden mr-2 flex-shrink-0" />
        <Eye 
          size={18} 
          className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
        />
        <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out uppercase">Voir plus</span>
      </button>
    );
  }

  if (context === 'product') {
    return (
      <div className="space-y-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBuyNow?.(id);
          }}
          className="w-full bg-black text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-900"
        >
          <CreditCard size={18} className="md:hidden mr-2 flex-shrink-0" />
          <CreditCard 
            size={18} 
            className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
          />
          <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out uppercase">Acheter maintenant</span>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart?.(id);
          }}
          className="w-full bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-700 active:text-white"
        >
          <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
          <ShoppingCart 
            size={18} 
            className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
          />
          <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out uppercase">Ajouter au panier</span>
        </button>
      </div>
    );
  }

  // category context (default)
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAddToCart?.(id);
      }}
      className="w-full bg-black text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-900"
    >
      <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
      <ShoppingCart 
        size={18} 
        className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
      />
      <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out uppercase">Ajouter au panier</span>
    </button>
  );
}

export default memo(ProductCardButtons);
