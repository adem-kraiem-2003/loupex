import React, { memo } from 'react';

interface ProductCardSelectionProps {
  selectedSize?: string;
  selectedColor?: string;
}

const ProductCardSelection = memo(function ProductCardSelection({
  selectedSize,
  selectedColor
}: ProductCardSelectionProps) {
  if (!selectedSize && !selectedColor) return null;

  return (
    <div className="mb-4 p-2 bg-gray-50 rounded-lg">
      {selectedSize && (
        <div className="text-xs text-gray-600">
          Taille: <span className="font-medium">{selectedSize}</span>
        </div>
      )}
      {selectedColor && (
        <div className="text-xs text-gray-600">
          Couleur: <span className="font-medium">{selectedColor}</span>
        </div>
      )}
    </div>
  );
});

export default ProductCardSelection;
