'use client';

import { ShoppingCart } from 'lucide-react';

interface AddToCartButtonProps {
  isInStock: boolean;
  isLoading: boolean;
  needsColor: boolean;
  needsSize: boolean;
  needsModel: boolean;
  hasColor: boolean;
  hasSize: boolean;
  hasModel: boolean;
  onClick: () => void;
}

export default function AddToCartButton({
  isInStock,
  isLoading,
  needsColor,
  needsSize,
  needsModel,
  hasColor,
  hasSize,
  hasModel,
  onClick,
}: AddToCartButtonProps) {
  const isDisabled =
    !isInStock ||
    isLoading ||
    (needsColor && !hasColor) ||
    (needsSize && !hasSize) ||
    (needsModel && !hasModel);

  const getButtonText = () => {
    if (!isInStock) return 'Produit indisponible';
    if (needsModel && !hasModel) return 'Choisissez un modèle';
    // ✅ RÈGLE 1: Couleur doit être sélectionnée AVANT la taille
    if (needsColor && !hasColor) return 'Choisissez une couleur';
    if (needsSize && !hasSize) return 'Choisissez une taille';
    return 'Ajouter au panier';
  };

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 group/btn relative overflow-hidden transition-all duration-300 ${
        isDisabled
          ? 'bg-gray-200 text-gray-500 border border-gray-400 shadow-sm cursor-not-allowed opacity-80'
          : 'bg-black text-white hover:bg-gray-800 active:bg-gray-900 border border-black shadow-md hover:shadow-lg active:scale-95'
      }`}
    >
      {isLoading ? (
        <>
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
          <span>Ajout en cours...</span>
        </>
      ) : (
        <>
          <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
          <ShoppingCart
            size={18}
            className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out"
          />
          <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">
            {getButtonText()}
          </span>
        </>
      )}
    </button>
  );
}
