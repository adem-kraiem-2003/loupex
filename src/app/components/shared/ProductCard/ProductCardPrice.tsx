interface ProductCardPriceProps {
  price: number;
  originalPrice?: number;
  hasPromotion: boolean;
}

export default function ProductCardPrice({
  price,
  originalPrice,
  hasPromotion
}: ProductCardPriceProps) {
  return (
    <div className="mb-4 pt-2 border-t border-gray-100 text-center">
      <span className="text-xl font-bold text-blue-600">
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
