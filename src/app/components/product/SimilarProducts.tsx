'use client';

import { memo, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ProductCard from '../shared/ProductCard';
import { generateProductTags } from '@/app/utils/productUtils';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: { color: string; image: string }[];
  sizes?: string[];
  colors?: string[];
  quantity?: number;
  createdAt?: string;
}

interface SimilarProductsProps {
  products: Product[];
}

const MemoizedProductCard = memo(ProductCard);

export default function SimilarProducts({ products }: SimilarProductsProps) {
  const router = useRouter();

  // Navigation optimisée via useCallback pour stabiliser la référence de la fonction
  // Maintenant que ProductCard passe son ID au callback, on peut passer la référence stable.
  const handleProductClick = useCallback((id: string) => {
    router.push(`/product?id=${id}`);
  }, [router]);

  // Optimisation: Pré-calculer les tags et les couleurs pour tous les produits
  // Cela évite de recalculer ces valeurs à chaque render de SimilarProducts
  const productData = useMemo(() => {
    return products.map(product => {
      const tags = generateProductTags({
        createdAt: product.createdAt,
        isPromotion: Boolean(product.originalPrice),
      });

      const availableColors = product.colors?.map((color) => {
        const [, hex] = color.split(':');
        return hex || '';
      }) || [];

      return {
        ...product,
        tags,
        availableColors
      };
    });
  }, [products]);

  if (products.length === 0) return null;

  return (
    <div className="border-t border-black bg-black/2">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-black">Produits similaires</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productData.map((product) => (
              <MemoizedProductCard
                key={product._id}
                id={product._id}
                title={product.name}
                price={product.price}
                originalPrice={product.originalPrice}
                images={product.images}
                stockStatus={(product.quantity || 0) > 0 ? 'in-stock' : 'out-of-stock'}
                availableColors={product.availableColors}
                context="product"
                tags={product.tags}
                // Passer la référence stable pour optimiser React.memo du ProductCard
                onCardClick={handleProductClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
