import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import ProductCard from '../shared/ProductCard';
import { generateProductTags, extractColorsFromProduct } from '@/app/utils/productUtils';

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

export default function SimilarProducts({ products }: SimilarProductsProps) {
  const router = useRouter();

  // ✅ Navigation mémoïsée pour éviter les re-renders des ProductCards
  const handleCardClick = useCallback((id: string) => {
    router.push(`/product?id=${id}`);
  }, [router]);

  // ✅ Pré-calculer les tags et couleurs pour toutes les produits
  const productTagsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    products.forEach(p => {
      map[p._id] = generateProductTags({
        createdAt: p.createdAt,
        isPromotion: Boolean(p.originalPrice)
      });
    });
    return map;
  }, [products]);

  const productColorsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    products.forEach(p => {
      map[p._id] = extractColorsFromProduct(p.colors || []);
    });
    return map;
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
            {products.map((product) => {
              return (
                <ProductCard
                  key={product._id}
                  id={product._id}
                  title={product.name}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  images={product.images}
                  stockStatus={(product.quantity || 0) > 0 ? 'in-stock' : 'out-of-stock'}
                  availableColors={productColorsMap[product._id]}
                  context="product"
                  tags={productTagsMap[product._id]}
                  onCardClick={handleCardClick}
                  onViewMore={handleCardClick}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
