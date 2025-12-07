'use client';

import React, { useMemo } from 'react';
import { Product } from '../u/types';
import Image from 'next/image';
import { Edit2, Trash2, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}

export const ProductCard = React.memo(({ product, onEdit, onDelete }: ProductCardProps) => {
  const mainImage = useMemo(() => {
    if (product.images && product.images.length > 0 && product.images[0]?.image) {
      return product.images[0].image;
    }
    return '/placeholder.png';
  }, [product.images]);

  const handleEdit = () => {
    onEdit(product);
  };

  const handleDelete = () => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${product.name}" ?`)) {
      onDelete(product._id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100">
        <Image
          src={mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.featured && (
            <span className="px-2 py-1 bg-yellow-500 text-white text-xs font-medium rounded">
              ⭐ Vedette
            </span>
          )}
          {!product.inStock && (
            <span className="px-2 py-1 bg-red-500 text-white text-xs font-medium rounded">
              Rupture
            </span>
          )}
          {product.inStock && (
            <span className="px-2 py-1 bg-green-500 text-white text-xs font-medium rounded">
              En stock
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
          {product.name}
        </h3>
        
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">
              {product.price.toFixed(2)} DT
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-500 line-through">
                {product.originalPrice.toFixed(2)} DT
              </span>
            )}
          </div>
        </div>

        {/* Category */}
        <div className="text-sm text-gray-600 mb-3">
          {product.category}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          {product.images && (
            <span>📷 {product.images.length} images</span>
          )}
          {product.sizes && (
            <span>📏 {product.sizes.length} tailles</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleEdit}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Edit2 size={16} />
            Modifier
          </button>
          
          <button
            onClick={handleDelete}
            className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
            title="Supprimer"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';
