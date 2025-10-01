// components/ProductDetails.tsx
import React from "react";

interface Product {
  brand?: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  description?: string;
}

export default function ProductDetails({ product }: { product: Product }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3 pb-6 border-b border-black">
        {product.brand && (
          <p className="text-sm font-medium text-black/60 uppercase tracking-wide">
            {product.brand}
          </p>
        )}
        <h1 className="text-3xl font-bold text-black leading-tight">
          {product.name}
        </h1>
        <p className="text-lg text-black/70">{product.category}</p>

        {/* Prix */}
        <div className="flex items-baseline space-x-3 pt-2">
          <span className="text-3xl font-bold text-black">
            {product.price.toFixed(2)} TND
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-lg text-black/40 line-through">
              {product.originalPrice.toFixed(2)} TND
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-black">Description</h3>
          <p className="text-black/80 leading-relaxed">{product.description}</p>
        </div>
      )}
    </div>
  );
}
