'use client';

import { memo, useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';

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
 * Sélecteur de taille amélioré avec affichage du stock
 */
const ProductSizeSelector = memo(function ProductSizeSelector({
  sizes,
  selectedSize,
  selectedColorHex,
  stockVariants = [],
  onSelect,
}: ProductSizeSelectorProps) {
  
  // Calculer le stock pour chaque taille en fonction de la couleur sélectionnée
  const sizeStockMap = useMemo(() => {
    const map: Record<string, { stock: number; hasVariants: boolean }> = {};
    
    sizes.forEach(size => {
      if (stockVariants.length === 0) {
        // Pas de variantes = stock non géré par variante
        map[size] = { stock: -1, hasVariants: false };
      } else if (selectedColorHex) {
        // Couleur sélectionnée: afficher le stock pour cette combinaison
        const variant = stockVariants.find(
          v => v.size === size && v.colorHex === selectedColorHex
        );
        map[size] = { 
          stock: variant?.stock ?? 0, 
          hasVariants: true 
        };
      } else {
        // Pas de couleur sélectionnée: afficher le stock total pour cette taille
        const totalForSize = stockVariants
          .filter(v => v.size === size)
          .reduce((sum, v) => sum + v.stock, 0);
        map[size] = { 
          stock: totalForSize, 
          hasVariants: true 
        };
      }
    });
    
    return map;
  }, [sizes, selectedColorHex, stockVariants]);

  if (sizes.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-black">Taille</h3>
        {stockVariants.length > 0 && (
          <span className="text-xs text-gray-500">
            {selectedColorHex ? 'Stock pour cette couleur' : 'Stock total'}
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {sizes.map((size) => {
          const { stock, hasVariants } = sizeStockMap[size] || { stock: -1, hasVariants: false };
          const isOutOfStock = hasVariants && stock === 0;
          const isLowStock = hasVariants && stock > 0 && stock <= 3;
          const isSelected = selectedSize === size;
          
          return (
            <button
              key={size}
              onClick={() => !isOutOfStock && onSelect(size)}
              disabled={isOutOfStock}
              className={`relative py-3 px-4 border rounded-lg font-medium text-sm transition-all ${
                isOutOfStock
                  ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                  : isSelected
                    ? 'border-black bg-black text-white'
                    : 'border-black/30 text-black hover:border-black'
              }`}
              title={
                isOutOfStock 
                  ? 'Rupture de stock' 
                  : hasVariants 
                    ? `${stock} en stock` 
                    : size
              }
            >
              {size}
              
              {/* Badge de stock */}
              {hasVariants && (
                <>
                  {isOutOfStock && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle size={10} className="text-white" />
                    </span>
                  )}
                  {isLowStock && !isOutOfStock && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                      {stock}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Légende */}
      {stockVariants.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-amber-500 rounded-full" />
            <span>Stock limité (≤3)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
              <AlertTriangle size={8} className="text-white" />
            </div>
            <span>Rupture</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default ProductSizeSelector;