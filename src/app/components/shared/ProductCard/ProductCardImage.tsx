import ProductCarousel from '../productcasserool';

interface ProductCardImageProps {
  images: string[];
  productTitle: string;
  isNew: boolean;
  hasPromotion: boolean;
  discountPercentage?: number;
  stockStatus: 'in-stock' | 'out-of-stock';
  priority?: boolean; // Pour LCP - charger en priorité
}

export default function ProductCardImage({
  images,
  productTitle,
  isNew,
  hasPromotion,
  discountPercentage,
  stockStatus,
  priority = false
}: ProductCardImageProps) {
  return (
    <ProductCarousel
      images={images}
      productTitle={productTitle}
      className="border border-gray-100"
      isNew={isNew}
      hasPromotion={hasPromotion}
      discountPercentage={discountPercentage}
      stockStatus={stockStatus}
      priority={priority}
    />
  );
}
