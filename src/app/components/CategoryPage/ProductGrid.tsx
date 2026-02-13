'use client';

import React, { memo } from 'react';
import { Package } from 'lucide-react';
import dynamic from 'next/dynamic';
import ProductCard from '../shared/ProductCard/index';

// Lazy load ProductCard pour les cartes non-prioritaires
const LazyProductCard = dynamic(() => import('../shared/ProductCard/LazyProductCard'), {
  loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded" />,
  ssr: true
});

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  quantity: number;
  colors: string[];
  images: Array<{ color: string; image: string }>;
  createdAt?: string;
}

interface ProductGridProps {
  products: Product[];
  onViewProduct: (productId: string) => void;
  onClearFilters: () => void;
  productTags: Record<string, string[]>;
  productColors: Record<string, string[]>;
  emptyMessage: string;
}

// ✅ Composant Empty State mémorisé
const EmptyState = memo(function EmptyState({ 
  emptyMessage, 
  onClearFilters 
}: { 
  emptyMessage: string; 
  onClearFilters: () => void;
}) {
  return (
    <div className="text-center py-20">
      <Package className="mx-auto text-gray-300 mb-6" size={80} />
      <h3 className="text-xl font-semibold text-gray-900 mb-3">Aucun produit trouvé</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        {emptyMessage}
      </p>
      <button
        onClick={onClearFilters}
        className="bg-black text-white px-6 py-3 rounded-none hover:bg-gray-800 transition-colors font-medium tracking-wide uppercase text-sm"
      >
        Réinitialiser le tri
      </button>
    </div>
  );
});

function ProductGrid({
  products,
  onViewProduct,
  onClearFilters,
  productTags,
  productColors,
  emptyMessage
}: ProductGridProps) {
  
  if (products.length === 0) {
    return <EmptyState emptyMessage={emptyMessage} onClearFilters={onClearFilters} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product, index) => {
        // Charger en priorité les 2 premières cartes (LCP), les autres en lazy
        const isPriority = index < 2;
        const isFirstBatch = index < 4;
        
        return isFirstBatch ? (
          <ProductCard
            id={product._id} 
            key={product._id}
            title={product.name}
            price={product.price}
            originalPrice={product.originalPrice}
            images={product.images || []}
            stockStatus={product.quantity > 0 ? 'in-stock' : 'out-of-stock'}
            tags={productTags[product._id] || []}
            availableColors={productColors[product._id] || []}
            context="category"
            category={product.category}
            priority={isPriority}
            onViewMore={() => onViewProduct(product._id)}
            onCardClick={() => onViewProduct(product._id)}
          />
        ) : (
          <LazyProductCard
            id={product._id} 
            key={product._id}
            title={product.name}
            price={product.price}
            originalPrice={product.originalPrice}
            images={product.images || []}
            stockStatus={product.quantity > 0 ? 'in-stock' : 'out-of-stock'}
            tags={productTags[product._id] || []}
            availableColors={productColors[product._id] || []}
            context="category"
            onViewMore={() => onViewProduct(product._id)}
            onCardClick={() => onViewProduct(product._id)}
          />
        );
      })}
    </div>
  );
}

// ✅ memo avec comparateur optimisé pour éviter re-renders inutiles
export default memo(ProductGrid, (prev, next) => {
  // 1. Vérifier les callbacks et messages simples
  if (
    prev.emptyMessage !== next.emptyMessage ||
    prev.onViewProduct !== next.onViewProduct ||
    prev.onClearFilters !== next.onClearFilters ||
    prev.productTags !== next.productTags ||
    prev.productColors !== next.productColors
  ) {
    return false;
  }

  // 2. Vérifier la longueur de la liste
  if (prev.products.length !== next.products.length) {
    return false;
  }

  // 3. Comparaison rapide par IDs via une boucle (plus performant que map + join)
  for (let i = 0; i < prev.products.length; i++) {
    if (prev.products[i]._id !== next.products[i]._id) {
      return false;
    }
  }
  
  return true;
});