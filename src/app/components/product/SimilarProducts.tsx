'use client';

import { memo, useCallback, useMemo } from 'react';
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

/**
 * SimilarProducts - Optimized component for displaying related products
 *
 * Optimizations:
 * - Uses React.memo to prevent unnecessary re-renders
 * - Uses useRouter for SPA navigation (no full page reload)
 * - Memoizes product transformations (tags/colors) to ensure stable props for ProductCard
 */
const SimilarProducts = memo(function SimilarProducts({ products }: SimilarProductsProps) {
  const router = useRouter();

  // ✅ Stable navigation callback
  const handleCardClick = useCallback((id: string) => {
    router.push(`/product?id=${id}`);
  }, [router]);

  // ✅ Memoize product transformations to prevent ProductCard re-renders
  // This ensures that tags and availableColors arrays remain stable between renders
  const transformedProducts = useMemo(() => {
    return products.map(product => ({
      ...product,
      productTags: generateProductTags({
        createdAt: product.createdAt,
        isNew: product.createdAt ? undefined : false, // Fallback if no date
        isPromotion: Boolean(product.originalPrice),
      }),
      availableColors: product.colors?.map((color) => {
        const [, hex] = color.split(':');
        return hex || '';
      }) || []
    }));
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
            {transformedProducts.map((product) => (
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
                tags={product.productTags}
                // Inline arrow function is still used but now it calls a stable handler
                // Ideally ProductCard should accept id in its callback, but this is already an improvement
                onCardClick={() => handleCardClick(product._id)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

SimilarProducts.displayName = 'SimilarProducts';

export default SimilarProducts;
