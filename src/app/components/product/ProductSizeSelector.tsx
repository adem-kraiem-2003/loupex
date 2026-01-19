'use client';

import { memo, useMemo } from 'react';

interface StockVariant {
  size: string;
  colorHex: string;
  colorName: string;
  stock: number;
}

interface ProductSizeSelectorProps {
  sizes: string[];
  selectedSize: string;
  selectedColorHex?: string | null;
  stockVariants?: StockVariant[];
  onSelect: (size: string) => void;
}

/**
 * Sélecteur de taille - RÈGLES STRICTES:
 * 1. Ne s'affiche QUE si une couleur est sélectionnée
 * 2. Affiche UNIQUEMENT les tailles avec stock > 0 pour la couleur sélectionnée
 * 3. Les tailles sans stock sont MASQUÉES (pas désactivées)
 */
const ProductSizeSelector = memo(function ProductSizeSelector({
  sizes,
  selectedSize,
  selectedColorHex,
  stockVariants = [],
  onSelect,
}: ProductSizeSelectorProps) {
  
  // ✅ RÈGLE 1: Ne pas afficher si aucune couleur sélectionnée
  // ET si des stockVariants existent (sinon fallback sur l'ancien comportement)
  const requiresColorFirst = stockVariants.length > 0;
  
  // ✅ RÈGLE 3: Filtrer les tailles disponibles pour la couleur sélectionnée
  const availableSizes = useMemo(() => {
    // Si pas de variantes de stock, afficher toutes les tailles
    if (stockVariants.length === 0) {
      return sizes;
    }
    
    // Si pas de couleur sélectionnée, retourner un tableau vide
    if (!selectedColorHex) {
      return [];
    }
    
    // Filtrer les tailles qui ont du stock pour cette couleur
    return sizes.filter(size => {
      const variant = stockVariants.find(
        v => v.size === size && v.colorHex === selectedColorHex
      );
      return variant && variant.stock > 0;
    });
  }, [sizes, selectedColorHex, stockVariants]);

  // ✅ RÈGLE 1: Ne pas afficher le sélecteur si couleur requise mais non sélectionnée
  if (requiresColorFirst && !selectedColorHex) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-black">Taille</h3>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
          <p className="text-gray-500 text-sm">
            👆 Veuillez d'abord sélectionner une couleur
          </p>
        </div>
      </div>
    );
  }

  // Si aucune taille disponible
  if (sizes.length === 0) return null;

  // ✅ RÈGLE 3: Si des tailles existent mais aucune disponible pour cette couleur
  if (requiresColorFirst && availableSizes.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-black">Taille</h3>
        </div>
        <div className="p-4 bg-red-50 rounded-lg border border-red-200 text-center">
          <p className="text-red-600 text-sm">
            ❌ Aucune taille disponible pour cette couleur
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-black">Taille</h3>
        {stockVariants.length > 0 && (
          <span className="text-xs text-green-600 font-medium">
            {availableSizes.length} taille(s) disponible(s)
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {/* ✅ RÈGLE 3: Afficher UNIQUEMENT les tailles disponibles */}
        {availableSizes.map((size) => {
          const isSelected = selectedSize === size;
          
          // Récupérer le stock pour afficher un indicateur
          const variant = stockVariants.find(
            v => v.size === size && v.colorHex === selectedColorHex
          );
          const stock = variant?.stock ?? 0;
          const isLowStock = stock > 0 && stock <= 3;
          
          return (
            <button
              key={size}
              onClick={() => onSelect(size)}
              className={`relative py-3 px-4 border rounded-lg font-medium text-sm transition-all ${
                isSelected
                  ? 'border-black bg-black text-white'
                  : 'border-black/30 text-black hover:border-black hover:bg-gray-50'
              }`}
              title={stockVariants.length > 0 ? `${stock} en stock` : size}
            >
              {size}
              
              {/* Badge stock faible */}
              {isLowStock && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                  {stock}
                </span>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Légende uniquement si stock faible existe */}
      {stockVariants.length > 0 && availableSizes.some(size => {
        const variant = stockVariants.find(v => v.size === size && v.colorHex === selectedColorHex);
        return variant && variant.stock > 0 && variant.stock <= 3;
      }) && (
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="w-3 h-3 bg-amber-500 rounded-full" />
          <span>Stock limité</span>
        </div>
      )}
    </div>
  );
});

export default ProductSizeSelector;