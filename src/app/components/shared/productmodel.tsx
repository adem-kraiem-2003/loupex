'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Eye, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import ImageShimmer from '../ImageShimmer';

interface ProductSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  productImage: string;
  availableSizes?: string[];
  availableColors?: { name: string; code: string }[];
  onConfirm: (size: string, color: string) => void;
  onViewMore: () => void;
}

export default function ProductSelectionModal({
  isOpen,
  onClose,
  productName,
  productImage,
  availableSizes,
  availableColors = [ // Utilisation des noms pour la cohérence
    { name: 'Rouge', code: '#EF4444' },
    { name: 'Bleu', code: '#3B82F6' },
    { name: 'Noir', code: '#000000' },
    { name: 'Blanc', code: '#FFFFFF' }
  ],
  onConfirm,
  onViewMore
}: ProductSelectionModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  // Utiliser le code hex pour la couleur sélectionnée pour la cohérence
  
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string } | undefined>(undefined);
  const [isImageLoading, setIsImageLoading] = useState(true);

  // Gérer l'échappement et le focus
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Reset selections when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedSize('');
      setSelectedColor(undefined);
    }
  }, [isOpen]);

  const handleConfirm = useCallback(() => {
    // 1. Vérifier la complétude des sélections requises
    const finalSize = requiresSize ? selectedSize : 'Non spécifié';
    const finalColor = requiresColor ? selectedColor : defaultColor;
     if (requiresSize && !selectedSize) {
        // Devrait être impossible si le bouton est activé, mais c'est une sécurité
        return; 
    }
    if (finalSize && finalColor) {
      // 2. Appeler onConfirm avec la taille sélectionnée et la couleur finale (par défaut si non requise)
      onConfirm(finalSize, `${finalColor.name}:${finalColor.hex}`);
      onClose();
    }
  }, [selectedSize, selectedColor, onConfirm, onClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  if (!isOpen) return null;
  const defaultColor = { name: 'Non spécifié', hex: 'N/A' };
  const requiresSize = availableSizes && availableSizes.length > 0;
  const requiresColor = availableColors && availableColors.length > 0;
  
  const isSizeSelected = !requiresSize || (requiresSize && selectedSize !== '');
  const isColorSelected = !requiresColor || (requiresColor && selectedColor !== undefined);
  
  const isSelectionComplete = isSizeSelected && isColorSelected;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slideUp">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 id="modal-title" className="text-xl font-bold text-gray-900">
            Personnalisez votre produit
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Fermer le modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Product Info */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-white">
              {isImageLoading && <ImageShimmer className="rounded-lg" />}
              <Image
                src={productImage}
                alt={productName}
                width={80}
                height={80}
                sizes="80px"
                loading="lazy"
                quality={75}
                className={`w-full h-full object-contain transition-opacity duration-300 ${
                  isImageLoading ? 'opacity-0' : 'opacity-100'
                }`}
                onLoad={() => setIsImageLoading(false)}
                onError={() => setIsImageLoading(false)}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 line-clamp-2">
                {productName}
              </h3>
            </div>
          </div>

          {/* Size Selection */}
          {requiresSize && (
            <div className="space-y-4"> {/* Utilisation du même espace-y que le composant de détail */}
              <h3 className="text-lg font-bold text-black">Taille</h3>
              <div className="grid grid-cols-4 gap-2"> {/* Utilisation du même grid et gap que le composant de détail */}
                {(availableSizes || []).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 px-4 border rounded-lg font-medium text-sm transition-all ${
                      selectedSize === size
                        ? "border-black bg-black text-white"
                        : "border-black/30 text-black hover:border-black"
                    }`}
                    aria-pressed={selectedSize === size}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Color Selection */}
          {requiresColor && (
            <div className="space-y-4"> {/* Utilisation du même espace-y que le composant de détail */}
              <h3 className="text-lg font-bold text-black">Couleur</h3>
              <div className="flex flex-wrap gap-3"> {/* Utilisation du même flex et gap que le composant de détail */}
                {availableColors.map((color, index) => (
                  <button
                    key={`${color.code}-${index}`} // Utiliser code pour l'unicité si name n'est pas unique
                    onClick={() => setSelectedColor({name: color.name, hex: color.code})}
                    className={`relative w-12 h-12 rounded-lg border-2 transition-all ${
                      selectedColor?.hex === color.code
                        ? "border-black scale-110"
                        : "border-black/30 hover:border-black hover:scale-105"
                    }`}
                    style={{ backgroundColor: color.code || '#f5f5f5' }}
                    aria-pressed={selectedColor?.hex === color.code}
                  >
                    {selectedColor?.hex === color.code && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-4 h-4 bg-white rounded-full border border-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Selected Summary */}
          {isSelectionComplete && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg animate-fadeIn">
              <p className="text-sm text-blue-900">
                <span className="font-semibold">Sélection : </span>
                {requiresSize && (
                  <>Taille <span className="font-bold">{selectedSize}</span></>
                )}
                {requiresSize && requiresColor && ' • '}
                {requiresColor && (
                  <>Couleur <span className="font-bold">{selectedColor?.name}</span></> // Afficher le nom de la couleur
                )}
                {!requiresSize && !requiresColor && 'Aucune sélection requise.'}
              </p>
            </div>
          )}
        </div>

       

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 space-y-3">
          {/* Bouton principal (Ajouter au panier) */}
          <button
            onClick={handleConfirm}
            disabled={!isSelectionComplete}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 group/btn relative overflow-hidden transition-all duration-300 ${
              !isSelectionComplete
                ? "bg-gray-200 text-gray-500 border border-gray-400 shadow-sm cursor-not-allowed opacity-80"
                : "bg-black text-white hover:bg-gray-800 active:bg-gray-900 border border-black shadow-md hover:shadow-lg active:scale-95"
            }`}
          >
            <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
            <ShoppingCart
              size={18}
              className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out"
            />
            <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">
              Ajouter au panier
            </span>
          </button>

          {/* Bouton secondaire (Voir les détails) - PLACÉ HORS DE LA GRILLE */}
          <button 
            onClick={onViewMore}
            className="w-full py-3 px-4 rounded-lg font-medium border-2 transition-all duration-300 flex items-center justify-center group/btn relative overflow-hidden active:scale-95 active:bg-gray-800
                       bg-white border-black text-black hover:bg-black hover:text-white"
          >
            <Eye size={18} className="md:hidden mr-2 flex-shrink-0" />
            <Eye 
              size={18} 
              className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
            />
            <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">
              Voir les détails du produit
            </span>
          </button>
        </div>
      

      </div>
    </div>
  );
}