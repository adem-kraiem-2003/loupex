import { memo } from 'react';

interface ProductCardPriceProps {
  price: number;
  originalPrice?: number;
  hasPromotion: boolean;
}

function ProductCardPrice({
  price,
  originalPrice,
  hasPromotion
}: ProductCardPriceProps) {
  return (
    <div className="mb-4 pt-2 border-t border-gray-100 text-center">
      <span className="text-xl font-bold text-black">
        {price.toFixed(2)} TND
      </span>
      {hasPromotion && (
        <span className="ml-2 text-sm text-gray-500 line-through">
          {originalPrice!.toFixed(2)} TND
        </span>
      )}
    </div>
  );
}

export default memo(ProductCardPrice);
