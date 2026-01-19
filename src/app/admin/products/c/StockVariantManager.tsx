'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Plus, Minus, Package, AlertTriangle, Check, Trash2 } from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

interface StockVariant {
  colorHex: string;
  colorName: string;
  size: string;
  stock: number;
  sku?: string;
}

interface ColorObject {
  hex: string;
  name: string;
}

interface StockVariantManagerProps {
  selectedColors: ColorObject[];
  selectedSizes: string[];
  stockVariants: StockVariant[];
  onChange: (variants: StockVariant[]) => void;
}

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

/**
 * Gestionnaire de stock par variante (Couleur × Taille)
 * Permet de définir le stock pour chaque combinaison couleur/taille
 */
export function StockVariantManager({
  selectedColors,
  selectedSizes,
  stockVariants,
  onChange
}: StockVariantManagerProps) {
  const [expandedColors, setExpandedColors] = useState<Set<string>>(new Set());

  // Générer toutes les combinaisons possibles
  const allCombinations = useMemo(() => {
    const combinations: { colorHex: string; colorName: string; size: string }[] = [];
    
    selectedColors.forEach(color => {
      selectedSizes.forEach(size => {
        combinations.push({
          colorHex: color.hex,
          colorName: color.name,
          size
        });
      });
    });
    
    return combinations;
  }, [selectedColors, selectedSizes]);

  // Obtenir le stock pour une combinaison
  const getStock = useCallback((colorHex: string, size: string): number => {
    const variant = stockVariants.find(
      v => v.colorHex === colorHex && v.size === size
    );
    return variant?.stock ?? 0;
  }, [stockVariants]);

  // Mettre à jour le stock pour une combinaison
  const updateStock = useCallback((colorHex: string, colorName: string, size: string, stock: number) => {
    const newVariants = [...stockVariants];
    const existingIndex = newVariants.findIndex(
      v => v.colorHex === colorHex && v.size === size
    );

    if (existingIndex >= 0) {
      if (stock === 0) {
        // Supprimer si stock = 0 et pas d'autres infos
        newVariants.splice(existingIndex, 1);
      } else {
        newVariants[existingIndex] = {
          ...newVariants[existingIndex],
          stock: Math.max(0, stock)
        };
      }
    } else if (stock > 0) {
      newVariants.push({
        colorHex,
        colorName,
        size,
        stock: Math.max(0, stock)
      });
    }

    onChange(newVariants);
  }, [stockVariants, onChange]);

  // Calculer le stock total pour une couleur
  const getColorTotalStock = useCallback((colorHex: string): number => {
    return stockVariants
      .filter(v => v.colorHex === colorHex)
      .reduce((sum, v) => sum + v.stock, 0);
  }, [stockVariants]);

  // Calculer le stock total global
  const totalStock = useMemo(() => {
    return stockVariants.reduce((sum, v) => sum + v.stock, 0);
  }, [stockVariants]);

  // Toggle expansion d'une couleur
  const toggleColor = useCallback((colorHex: string) => {
    setExpandedColors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(colorHex)) {
        newSet.delete(colorHex);
      } else {
        newSet.add(colorHex);
      }
      return newSet;
    });
  }, []);

  // Appliquer le même stock à toutes les tailles d'une couleur
  const applyToAllSizes = useCallback((colorHex: string, colorName: string, stock: number) => {
    const newVariants = stockVariants.filter(v => v.colorHex !== colorHex);
    
    selectedSizes.forEach(size => {
      if (stock > 0) {
        newVariants.push({
          colorHex,
          colorName,
          size,
          stock
        });
      }
    });

    onChange(newVariants);
  }, [stockVariants, selectedSizes, onChange]);

  if (selectedColors.length === 0 || selectedSizes.length === 0) {
    return (
      <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 text-gray-500">
          <AlertTriangle size={20} />
          <span className="text-sm">
            Sélectionnez au moins une couleur et une taille pour gérer le stock par variante
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="md:col-span-2 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="text-blue-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-900">
            Stock par Variante
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            Total: <span className="font-bold text-gray-900">{totalStock}</span> unités
          </span>
          {totalStock > 0 && (
            <Check className="text-green-500" size={16} />
          )}
        </div>
      </div>

      {/* Info */}
      <p className="text-sm text-gray-600">
        Définissez le stock pour chaque combinaison couleur/taille. 
        Le stock total sera calculé automatiquement.
      </p>

      {/* Liste des couleurs */}
      <div className="space-y-3">
        {selectedColors.map(color => {
          const isExpanded = expandedColors.has(color.hex);
          const colorStock = getColorTotalStock(color.hex);

          return (
            <div 
              key={color.hex}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Header de la couleur */}
              <button
                type="button"
                onClick={() => toggleColor(color.hex)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-6 h-6 rounded border border-gray-300"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="font-medium text-gray-900">{color.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${colorStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {colorStock} unités
                  </span>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Tailles de cette couleur */}
              {isExpanded && (
                <div className="p-4 space-y-4">
                  {/* Actions rapides */}
                  <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                    <span className="text-xs text-gray-500">Appliquer à toutes les tailles:</span>
                    {[5, 10, 20, 50].map(qty => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => applyToAllSizes(color.hex, color.name, qty)}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                      >
                        {qty}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => applyToAllSizes(color.hex, color.name, 0)}
                      className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition flex items-center gap-1"
                    >
                      <Trash2 size={12} />
                      Reset
                    </button>
                  </div>

                  {/* Grille des tailles */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {selectedSizes.map(size => {
                      const stock = getStock(color.hex, size);
                      
                      return (
                        <div 
                          key={`${color.hex}-${size}`}
                          className="flex items-center justify-between p-2 bg-white rounded border border-gray-200"
                        >
                          <span className="text-sm font-medium text-gray-700 w-12">
                            {size}
                          </span>
                          
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateStock(color.hex, color.name, size, stock - 1)}
                              disabled={stock === 0}
                              className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Minus size={14} />
                            </button>
                            
                            <input
                              type="number"
                              min="0"
                              value={stock}
                              onChange={(e) => {
                                const value = parseInt(e.target.value) || 0;
                                updateStock(color.hex, color.name, size, value);
                              }}
                              className="w-14 text-center py-1 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                            
                            <button
                              type="button"
                              onClick={() => updateStock(color.hex, color.name, size, stock + 1)}
                              className="p-1 rounded bg-gray-100 hover:bg-gray-200"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Résumé */}
      {stockVariants.length > 0 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 text-green-700">
            <Check size={16} />
            <span className="text-sm font-medium">
              {stockVariants.length} variante(s) configurée(s) - Total: {totalStock} unités
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default StockVariantManager;
