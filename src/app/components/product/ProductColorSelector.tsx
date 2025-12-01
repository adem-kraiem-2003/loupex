'use client';

import { memo, useMemo } from 'react';
import { Check, AlertTriangle } from 'lucide-react';

interface ProductColor {
  name: string;
  hex: string | null;
  images: string[];
}

interface StockVariant {
  size: string;
  colorHex: string;
  colorName: string;
  stock: number;
}

interface ProductColorSelectorProps {
  colors: ProductColor[];
  selectedColor: ProductColor | null;
  stockVariants?: StockVariant[];
  onSelect: (color: ProductColor, index: number) => void;
}

/**
 * Sélecteur de couleur amélioré avec affichage du stock
 */
const ProductColorSelector = memo(function ProductColorSelector({
  colors,
  selectedColor,
  stockVariants = [],
  onSelect,
}: ProductColorSelectorProps) {
  
  // Calculer le stock total pour chaque couleur
  const colorStockMap = useMemo(() => {
    const map: Record<string, { stock: number; hasVariants: boolean }> = {};
    
    colors.forEach(color => {
      if (!color.hex) return;
      
      if (stockVariants.length === 0) {
        map[color.hex] = { stock: -1, hasVariants: false };
      } else {
        const totalForColor = stockVariants
          .filter(v => v.colorHex === color.hex)
          .reduce((sum, v) => sum + v.stock, 0);
        map[color.hex] = { 
          stock: totalForColor, 
          hasVariants: true 
        };
      }
    });
    
    return map;
  }, [colors, stockVariants]);

  if (colors.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-black">Couleur</h3>
        {selectedColor && (
          <span className="text-sm text-gray-600 font-medium">
            {selectedColor.name}
          </span>
        )}
      </div>
      
      <div className="flex flex-wrap gap-3">
        {colors.map((color, index) => {
          const colorHex = color.hex || '#f5f5f5';
          const { stock, hasVariants } = colorStockMap[colorHex] || { stock: -1, hasVariants: false };
          const isOutOfStock = hasVariants && stock === 0;
          const isLowStock = hasVariants && stock > 0 && stock <= 5;
          const isSelected = selectedColor?.hex === color.hex;
          
          // Détecter si la couleur est claire pour ajuster le contraste
          const isLightColor = colorHex && isLightHex(colorHex);
          
          return (
            <div key={`${color.hex}-${index}`} className="relative group">
              <button
                onClick={() => !isOutOfStock && onSelect(color, index)}
                disabled={isOutOfStock}
                className={`relative w-12 h-12 rounded-lg border-2 transition-all ${
                  isOutOfStock
                    ? 'opacity-40 cursor-not-allowed'
                    : isSelected
                      ? 'border-black scale-110 shadow-lg'
                      : 'border-black/30 hover:border-black hover:scale-105'
                }`}
                style={{ backgroundColor: colorHex }}
                aria-label={`Sélectionner la couleur ${color.name}${isOutOfStock ? ' (rupture)' : ''}`}
                title={`${color.name}${hasVariants ? ` - ${stock} en stock` : ''}`}
              >
                {/* Check mark pour sélection */}
                {isSelected && !isOutOfStock && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Check 
                      size={20} 
                      className={isLightColor ? 'text-black' : 'text-white'} 
                      strokeWidth={3}
                    />
                  </div>
                )}
                
                {/* Indicateur rupture */}
                {isOutOfStock && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-0.5 bg-red-500 rotate-45 absolute" />
                  </div>
                )}
              </button>
              
              {/* Badge stock faible */}
              {isLowStock && !isOutOfStock && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold shadow">
                  {stock}
                </span>
              )}
              
              {/* Badge rupture */}
              {isOutOfStock && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center shadow">
                  <AlertTriangle size={10} className="text-white" />
                </span>
              )}
              
              {/* Tooltip au hover */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                {color.name}
                {hasVariants && (
                  <span className={isOutOfStock ? 'text-red-300' : isLowStock ? 'text-amber-300' : 'text-green-300'}>
                    {' '}• {stock} en stock
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Légende si variantes actives */}
      {stockVariants.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-amber-500 rounded-full" />
            <span>Stock limité</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span>Rupture</span>
          </div>
        </div>
      )}
    </div>
  );
});

/**
 * Détecte si une couleur hex est claire
 */
function isLightHex(hex: string): boolean {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
}

export default ProductColorSelector;