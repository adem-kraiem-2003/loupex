'use client';

import { useState, useCallback, memo } from 'react';
import OptimizedImage from '../OptimizedImage';
import { Minus, Plus, X } from 'lucide-react';
import ImageShimmer from "../ImageShimmer";

interface CartListItemProps {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
  onRemove: (id: string, size?: string, color?: string, image?: string) => void; 
  onUpdateQuantity: (id: string, quantity: number, size?: string, color?: string, image?: string) => void; 
}

function CartListItem({
  id,
  title,
  price,
  imageUrl,
  quantity,
  size,
  color,
  image,
  onRemove,
  onUpdateQuantity
}: CartListItemProps) {
  const [isImageLoading, setIsImageLoading] = useState(true);

  // ✅ useCallback pour éviter re-création des handlers
  const handleIncrement = useCallback(() => {
    onUpdateQuantity(id, quantity + 1, size, color, image); 
  }, [id, quantity, size, color, image, onUpdateQuantity]);

  const handleDecrement = useCallback(() => {
    if (quantity > 1) {
      onUpdateQuantity(id, quantity - 1, size, color, image); 
    } else {
      onRemove(id, size, color, image);
    }
  }, [id, quantity, size, color, image, onUpdateQuantity, onRemove]);

  // ✅ Simple: vérifier si la valeur existe ET n'est pas "Non spécifié"
  const hasValidSize = size && !size.toLowerCase().includes('non spécifié') && !size.toLowerCase().includes('non specifie');
  const hasValidColor = color && !color.toLowerCase().includes('non spécifié') && !color.toLowerCase().includes('non specifie');
  
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      <div className="p-3 sm:p-4">
        {/* En-tête: Image + Titre + Bouton supprimer */}
        <div className="flex gap-3 sm:gap-4 mb-3">
          {/* Image optimisée pour mobile */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 overflow-hidden rounded-lg">
            {isImageLoading && <ImageShimmer className="rounded-lg" />}
            <OptimizedImage
              src={imageUrl} 
              alt={title} 
              fill
              sizes="(max-width: 640px) 80px, 96px"
              loading="lazy"
              quality={75}
              className={`object-cover transition-opacity duration-300 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={() => setIsImageLoading(false)}
              onError={(e) => {
                console.warn(`Erreur de chargement pour l'image du panier:`, imageUrl);
                (e.target as HTMLImageElement).src = '/api/placeholder/128/128'; 
                setIsImageLoading(false);
              }}
            />
          </div>

          {/* Titre et bouton supprimer */}
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex justify-between items-start gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 text-base sm:text-lg leading-tight line-clamp-2">
                {title}
              </h3>
              <button
                onClick={() => onRemove(id, size, color, image)} 
                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0"
                title="Retirer du panier"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Prix unitaire - visible sur mobile */}
            <div className="text-lg sm:text-xl font-bold text-gray-900 mt-auto">
              {price.toFixed(2)} TND
            </div>
          </div>
        </div>

        {/* ✅ Variantes - Affiche toujours la taille (Standard si vide) et couleur si valide */}
        <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-gray-100">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-lg text-sm">
            <span className="text-gray-500">Taille:</span>
            <span className="font-medium text-gray-900">
              {hasValidSize ? size : 'Standard'}
            </span>
          </div>
          {hasValidColor && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-lg text-sm">
              <span className="text-gray-500">Couleur:</span>
              
              <span 
                className="inline-block w-4 h-4 rounded-full border border-gray-300" 
                style={{ backgroundColor: color.split(':')[1] || color }}
              />
            </div>
          )}
        </div>
        
        {/* Contrôles de quantité et total */}
        <div className="flex items-center justify-between gap-3">
          {/* Contrôles de quantité */}
          <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
            <button
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className={`p-2.5 sm:p-3 ${
                quantity <= 1 
                  ? 'text-gray-300 cursor-not-allowed bg-gray-50' 
                  : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
              } transition-colors`}
              title="Diminuer la quantité"
            >
              <Minus size={18} strokeWidth={2.5} />
            </button>
            
            <span className="min-w-[3rem] text-center font-bold text-base sm:text-lg px-2">
              {quantity}
            </span>
            
            <button
              onClick={handleIncrement}
              className="p-2.5 sm:p-3 text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
              title="Augmenter la quantité"
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          </div>
          
          {/* Total de la ligne */}
          <div className="text-right">
            <div className="text-xs text-gray-500 mb-0.5">Total</div>
            <div className="text-lg sm:text-xl font-bold text-gray-900">
              {(price * quantity).toFixed(2)} TND
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ✅ memo avec comparateur personnalisé pour éviter re-renders inutiles
export default memo(CartListItem, (prev, next) => 
  prev.id === next.id && 
  prev.quantity === next.quantity && 
  prev.price === next.price
);