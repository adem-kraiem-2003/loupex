import React, { memo } from 'react';

interface ProductCardTitleProps {
  title: string;
}

const ProductCardTitle = memo(function ProductCardTitle({ title }: ProductCardTitleProps) {
  return (
    <h3 className="font-heading font-bold text-gray-900 mb-4 line-clamp-2 text-xl leading-snug text-center">
      {title}
    </h3>
  );
});

export default ProductCardTitle;
