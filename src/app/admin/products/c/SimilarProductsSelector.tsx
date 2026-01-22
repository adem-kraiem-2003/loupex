'use client';

import React, { useState, useMemo } from 'react';
import { X, Search, Package, Check } from 'lucide-react';
import Image from 'next/image';

interface Product {
  _id: string;
  name: string;
  price: number;
  images: Array<{ color: string; image: string }>;
  category: string;
}

interface SimilarProductsSelectorProps {
  allProducts: Product[];
  selectedIds: string[];
  currentProductId?: string; // Pour exclure le produit en cours d'édition
  onChange: (ids: string[]) => void;
}

export function SimilarProductsSelector({
  allProducts = [],
  selectedIds = [],
  currentProductId,
  onChange
}: SimilarProductsSelectorProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Mémoïser les props pour éviter les re-renders
  const safeAllProducts = useMemo(() => allProducts || [], [allProducts]);
  const safeSelectedIds = useMemo(() => selectedIds || [], [selectedIds]);

  // Filtrer les produits disponibles (exclure le produit actuel)
  const availableProducts = useMemo(() => {
    return safeAllProducts.filter(p => p._id !== currentProductId);
  }, [safeAllProducts, currentProductId]);

  // Filtrer par recherche
  const filteredProducts = useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return availableProducts;
    const query = searchQuery.toLowerCase();
    return availableProducts.filter(p => 
      p.name?.toLowerCase().includes(query) ||
      p.category?.toLowerCase().includes(query)
    );
  }, [availableProducts, searchQuery]);

  // Produits sélectionnés (avec leurs détails)
  const selectedProducts = useMemo(() => {
    return safeSelectedIds
      .map(id => safeAllProducts.find(p => p._id === id))
      .filter((p): p is Product => p !== undefined);
  }, [safeSelectedIds, safeAllProducts]);

  const handleToggleProduct = (productId: string) => {
    if (safeSelectedIds.includes(productId)) {
      onChange(safeSelectedIds.filter(id => id !== productId));
    } else {
      onChange([...safeSelectedIds, productId]);
    }
  };

  const handleRemoveProduct = (productId: string) => {
    onChange(safeSelectedIds.filter(id => id !== productId));
  };

  return (
    <div className="md:col-span-2 space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Produits Similaires
          <span className="ml-2 text-xs text-gray-500">
            ({safeSelectedIds.length} sélectionné{safeSelectedIds.length > 1 ? 's' : ''})
          </span>
        </label>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          {isExpanded ? 'Réduire' : 'Choisir des produits'}
        </button>
      </div>

      {/* Produits sélectionnés (toujours visible) */}
      {selectedProducts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedProducts.map(product => (
            <div
              key={product._id}
              className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5"
            >
              {product.images[0]?.image && (
                <Image
                  src={product.images[0].image}
                  alt={product.name}
                  width={24}
                  height={24}
                  className="w-6 h-6 object-cover rounded"
                />
              )}
              <span className="text-sm text-blue-800 font-medium max-w-[150px] truncate">
                {product.name}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveProduct(product._id)}
                className="text-blue-400 hover:text-red-500 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Panneau de sélection (visible quand expanded) */}
      {isExpanded && (
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          {/* Barre de recherche */}
          <div className="p-3 border-b border-gray-200 bg-gray-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un produit..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          {/* Liste des produits */}
          <div className="max-h-64 overflow-y-auto">
            {filteredProducts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Package className="mx-auto mb-2" size={24} />
                <p className="text-sm">Aucun produit trouvé</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredProducts.map(product => {
                  const isSelected = safeSelectedIds.includes(product._id);
                  return (
                    <button
                      key={product._id}
                      type="button"
                      onClick={() => handleToggleProduct(product._id)}
                      className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left ${
                        isSelected ? 'bg-blue-50' : ''
                      }`}
                    >
                      {/* Checkbox visuel */}
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        isSelected 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'border-gray-300'
                      }`}>
                        {isSelected && <Check size={14} className="text-white" />}
                      </div>

                      {/* Image */}
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {product.images[0]?.image ? (
                          <Image
                            src={product.images[0].image}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package size={16} className="text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Infos */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {product.category} • {product.price.toFixed(2)} TND
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} disponible{filteredProducts.length > 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Message d'aide */}
      {!isExpanded && selectedProducts.length === 0 && (
        <p className="text-xs text-gray-500">
          Choisissez des produits à afficher dans la section &quot;Produits similaires&quot; de la page produit.
          Si aucun produit n&apos;est choisi, les produits de la même catégorie seront affichés automatiquement.
        </p>
      )}
    </div>
  );
}
