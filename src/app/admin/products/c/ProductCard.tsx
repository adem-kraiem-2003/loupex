'use client';

import React, { useCallback, useMemo } from 'react';
import OptimizedImage from '../../../components/OptimizedImage';
import { useRouter } from 'next/navigation';
import { Edit, Trash2, Eye } from 'lucide-react';
import { Product } from '../u/types';

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}

export const ProductCard = React.memo(({ product, onEdit, onDelete }: ProductCardProps) => {
  const router = useRouter();

  const mainImage = useMemo(() => {
    if (product.images && product.images.length > 0) {
      return product.images[0].image;
    }
    return 'https://via.placeholder.com/300x300?text=Image+Non+Disponible';
  }, [product.images]);

  const priceInfo = useMemo(() => {
    const hasDiscount = product.discount && product.discount > 0;
    return {
      current: product.price,
      original: hasDiscount ? product.originalPrice : undefined,
      hasDiscount: hasDiscount || false
    };
  }, [product.price, product.originalPrice, product.discount]);

  const handleView = useCallback(() => {
    router.push(`/product?id=${product._id}`);
  }, [router, product._id]);

  const handleEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(product);
  }, [onEdit, product]);

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(product._id);
  }, [onDelete, product._id]);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300 group">
      {/* Section cliquable */}
      <div onClick={handleView} className="cursor-pointer relative">
      <div className="aspect-w-1 aspect-h-1 bg-gray-200 h-48 relative overflow-hidden">
        <OptimizedImage
          src={mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 300px"
          quality={75}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            const img = e.currentTarget;
            img.src = 'https://via.placeholder.com/300x300?text=Image+Non+Disponible';
          }}
        />          {priceInfo.hasDiscount && (
            <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold">
              -{product.discount}%
            </div>
          )}

          {product.featured && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-md text-xs font-bold">
              ⭐ Vedette
            </div>
          )}

          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
            <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" size={32} />
          </div>
        </div>

        <div className="p-4 group-hover:bg-gray-50 transition-colors duration-300">
          <h3 className="font-semibold text-gray-900 mb-1 truncate group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-gray-600 mb-2">{product.category}</p>

          <div className="mb-2">
            {priceInfo.hasDiscount && priceInfo.original ? (
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-red-600">
                  {priceInfo.current.toFixed(2)} TND
                </span>
                <span className="text-sm text-gray-500 line-through">
                  {priceInfo.original.toFixed(2)} TND
                </span>
              </div>
            ) : (
              <span className="text-lg font-bold text-blue-600">
                {priceInfo.current.toFixed(2)} TND
              </span>
            )}
          </div>

          {product.brand && (
            <p className="text-xs text-gray-500 mb-1">Marque: {product.brand}</p>
          )}

          <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
            <span>Stock: {product.quantity || 0}</span>
            <span
              className={`px-2 py-1 rounded ${
                product.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {product.inStock ? 'En stock' : 'Rupture'}
            </span>
          </div>

          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-2">
              <span className="text-xs text-gray-500">Tailles: </span>
              <span className="text-xs">{product.sizes.join(', ')}</span>
            </div>
          )}

          {product.colors && product.colors.length > 0 && (
            <div className="mb-3">
              <span className="text-xs text-gray-500">Couleurs: </span>
              <div className="flex flex-wrap gap-1 mt-1">
                {product.colors.slice(0, 5).map((colorStr, colorIndex) => {
                  const parts = colorStr.split(':');
                  const colorName = parts[0];
                  const colorHex = parts[1] || '#000000';
                  const colorImages = product.images.filter(img => img.color === colorHex);

                  return (
                    <div key={colorIndex} className="flex items-center space-x-1">
                      <div
                        className="w-3 h-3 rounded-full border border-gray-300 relative"
                        style={{ backgroundColor: colorHex }}
                        title={`${colorName} - ${colorImages.length} image(s)`}
                      >
                        {colorImages.length > 0 && (
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {product.colors.length > 5 && (
                  <span className="text-xs text-gray-500">+{product.colors.length - 5}</span>
                )}
              </div>
            </div>
          )}

          <div className="text-xs text-gray-500 space-y-1">
            {product.sku && <div>SKU: {product.sku}</div>}
            {product.createdAt && (
              <div>Créé: {new Date(product.createdAt).toLocaleDateString('fr-FR')}</div>
            )}
          </div>
        </div>
      </div>

      {/* Section actions */}
      <div className="px-4 pb-4">
        <div className="flex space-x-2">
          <button
            onClick={handleEdit}
            className="flex-1 bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200 transition-colors flex items-center justify-center space-x-1"
          >
            <Edit size={14} />
            <span>Éditer</span>
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200 transition-colors flex items-center justify-center space-x-1"
          >
            <Trash2 size={14} />
            <span>Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Optimisation: ne re-render que si le produit a changé
  return (
    prevProps.product._id === nextProps.product._id &&
    prevProps.product.updatedAt === nextProps.product.updatedAt
  );
});

ProductCard.displayName = 'ProductCard';