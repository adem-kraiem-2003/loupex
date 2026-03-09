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

function SimilarProducts({ products }: SimilarProductsProps) {
  const router = useRouter();

  const handleCardClick = useCallback((id: string) => {
    router.push(`/product?id=${id}`);
  }, [router]);

  const productsWithMetadata = useMemo(() => {
    return products.map(product => {
      const productTags = generateProductTags({
        createdAt: product.createdAt,
        isPromotion: Boolean(product.originalPrice),
      });

      const availableColors =
        product.colors?.map((color) => {
          const [, hex] = color.split(':');
          return hex || '';
        }) || [];

      return {
        ...product,
        productTags,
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
            {productsWithMetadata.map((product) => {
              return (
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
                  onCardClick={handleCardClick}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(SimilarProducts);
